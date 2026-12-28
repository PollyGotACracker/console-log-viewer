"use client";

import { useState } from "react";

/** JSON에서 누락/변형되는 모든 값을 명시적으로 표시하기 위한 replacer */
function stringifyWithAllValues(value: unknown): string {
  const replacer = (_key: string, val: unknown): unknown => {
    if (val === undefined) return "__undefined__";
    if (typeof val === "function")
      return `[Function: ${(val as (...args: unknown[]) => unknown).name || "anonymous"}]`;
    if (typeof val === "symbol") return `[Symbol(${val.description ?? ""})]`;
    if (typeof val === "bigint") return `${val}n`;
    if (Number.isNaN(val)) return "__NaN__";
    if (val === Infinity) return "__Infinity__";
    if (val === -Infinity) return "__-Infinity__";
    return val;
  };
  if (typeof value === "string") return value;
  try {
    return JSON.stringify(value, replacer, 2)
      .replace(/"__undefined__"/g, "undefined")
      .replace(/"__NaN__"/g, "NaN")
      .replace(/"__Infinity__"/g, "Infinity")
      .replace(/"__-Infinity__"/g, "-Infinity");
  } catch {
    return String(value);
  }
}

function runWithCapturedLogs(fn: () => void): string[] {
  const logs: string[] = [];
  const originalLog = console.log;

  console.log = (...args: unknown[]) => {
    const message = args
      .map((arg) =>
        typeof arg === "string" ? arg : stringifyWithAllValues(arg),
      )
      .join(" ");
    logs.push(message);
    originalLog(...args);
  };

  try {
    fn();
  } finally {
    console.log = originalLog;
  }

  return logs;
}

type ExampleFunction = {
  name: string;
  fn: () => void;
};

export default function Home() {
  const [code, setCode] = useState<string>(DEFAULT_FUNCTION);
  const [logs, setLogs] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleRun = () => {
    setError(null);
    setLogs([]);

    try {
      // 사용자가 입력한 문자열에서 함수 객체 생성
      const fn = new Function(`return (${code});`)();

      if (typeof fn !== "function") {
        throw new Error(
          "코드가 함수가 아닙니다. function으로 함수를 정의해주세요.",
        );
      }

      const captured = runWithCapturedLogs(fn as () => void);
      setLogs(captured);
    } catch (e) {
      const message =
        e instanceof Error
          ? e.message
          : "코드를 실행하는 중 오류가 발생했습니다.";
      setError(message);
    }
  };

  return (
    <div className="flex w-full h-screen overflow-y-hidden justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex h-full w-full overflow-y-hidden flex-col gap-6 py-6 px-6 sm:px-10 bg-white dark:bg-neutral-950">
        <header className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-black dark:text-zinc-50">
            함수의 console.log 출력 확인하기
          </h1>
          <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400">
            아래에 함수를 입력한 뒤 &quot;실행하기&quot;를 누르면, 함수 내부의
            여러{" "}
            <code className="rounded bg-zinc-100 px-1 py-0.5 text-xs text-zinc-800 dark:bg-zinc-900 dark:text-zinc-100">
              console.log(...)
            </code>{" "}
            호출 결과를 화면에 출력합니다.
          </p>
        </header>
        <section className="flex flex-wrap gap-3">
          {EXAMPLE_FUNCTIONS.map((item) => (
            <button
              key={item.name}
              type="button"
              className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-xs font-medium text-zinc-700 shadow-sm transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
              onClick={() => setCode(item.fn.toString())}
            >
              {item.name}
            </button>
          ))}
        </section>
        <section className="grid flex-1 min-h-0 gap-6 lg:grid-cols-2">
          <div className="flex h-full min-h-0 flex-col gap-3">
            <label className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
              함수 코드
            </label>
            <div className="flex-1 min-h-0 overflow-hidden">
              <textarea
                className="h-full w-full resize-none overflow-y-auto rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm font-mono text-zinc-900 shadow-sm outline-none focus:border-zinc-400 focus:ring-2 focus:ring-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-500 dark:focus:ring-zinc-700 custom-scrollbar"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                spellCheck={false}
              />
            </div>
            <button
              type="button"
              onClick={handleRun}
              className="mt-1 inline-flex h-10 items-center justify-center rounded-md bg-black px-4 text-sm font-medium text-white shadow-sm transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
            >
              실행하기
            </button>
            <p className="text-xs text-zinc-500 dark:text-zinc-500">
              예시: <code>function myFn() {"{ console.log('hello'); }"}</code>
            </p>
          </div>

          <div className="flex h-full min-h-0 flex-col gap-3">
            <span className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
              console.log 출력
            </span>

            <div className="flex-1 min-h-0 overflow-hidden">
              <div className="h-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-800 shadow-inner overflow-y-auto custom-scrollbar dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100">
                {error ? (
                  <div className="text-red-600 dark:text-red-400 whitespace-pre-wrap">
                    {error}
                  </div>
                ) : logs.length === 0 ? (
                  <div className="text-zinc-400 dark:text-zinc-500">
                    아직 출력된 로그가 없습니다. 함수를 실행해 보세요.
                  </div>
                ) : (
                  <ul className="space-y-1">
                    {logs.map((log, index) => (
                      <li
                        key={index}
                        className="whitespace-pre-wrap rounded bg-zinc-900/5 px-2 py-1 font-mono text-zinc-900 dark:bg-zinc-100/5 dark:text-zinc-100"
                      >
                        <span className="mr-2 text-zinc-400 dark:text-zinc-500">
                          {index + 1}.
                        </span>
                        {log}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>
      <style jsx global>{`
        .custom-scrollbar {
          scrollbar-width: thin;
          scrollbar-color: #a1a1aa transparent;
        }

        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
        }

        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }

        .custom-scrollbar::-webkit-scrollbar-thumb {
          background-color: #a1a1aa;
          border-radius: 999px;
        }

        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background-color: #71717a;
        }
      `}</style>
    </div>
  );
}

const DEFAULT_FUNCTION = `function example() {
  const a = 1;
  function b() {
    console.log({k:undefined});
  }
  b();
}
`;

function simpleLog() {
  console.log("hello from simpleLog");
}

function nestedFunctionExample() {
  const a = 1;
  function log() {
    console.log("nested value:", a);
  }
  log();
}

function arrayMapExample() {
  const numbers = [1, 2, 3, 4];
  const doubled = numbers.map((n) => n * 2);
  console.log("doubled:", doubled);
}

const EXAMPLE_FUNCTIONS: ExampleFunction[] = [
  { name: "simpleLog", fn: simpleLog },
  { name: "nestedFunctionExample", fn: nestedFunctionExample },
  { name: "arrayMapExample", fn: arrayMapExample },
];
