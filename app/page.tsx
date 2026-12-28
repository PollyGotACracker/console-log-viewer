"use client";

import { useEffect, useRef, useState } from "react";
import { EXAMPLES } from "@/lib/examples";
import type { ConsoleLevel, RunnerMessage } from "@/lib/runner.worker";

const RUN_TIME_LIMIT_MS = 5000;
const RUN_TIME_LIMIT_SECONDS = RUN_TIME_LIMIT_MS / 1000;

type OutputEntry = { level: ConsoleLevel | "exception"; text: string };

const LEVEL_STYLES: Record<OutputEntry["level"], string> = {
  log: "bg-zinc-900/5 dark:bg-zinc-100/5",
  info: "bg-blue-500/10 text-blue-800 dark:text-blue-300",
  debug: "bg-zinc-900/5 text-zinc-600 dark:bg-zinc-100/5 dark:text-zinc-400",
  warn: "bg-amber-500/15 text-amber-800 dark:text-amber-300",
  error: "bg-red-500/10 text-red-700 dark:text-red-300",
  exception: "border border-red-500/50 bg-red-500/10 text-red-700 dark:text-red-300",
};

export default function Home() {
  const [code, setCode] = useState(EXAMPLES[0].code);
  const [entries, setEntries] = useState<OutputEntry[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const stopRef = useRef<() => void>(() => {});

  useEffect(() => () => stopRef.current(), []);

  const handleRun = () => {
    stopRef.current();
    setEntries([]);
    setIsRunning(true);

    const worker = new Worker(new URL("../lib/runner.worker.ts", import.meta.url));
    let isFinished = false;

    const addEntry = (entry: OutputEntry) => setEntries((previous) => [...previous, entry]);
    const addException = (text: string) => addEntry({ level: "exception", text });

    const stop = () => {
      clearTimeout(timeLimit);
      worker.terminate();
      setIsRunning(false);
    };
    const timeLimit = setTimeout(() => {
      stop();
      if (!isFinished) {
        addException(`${RUN_TIME_LIMIT_SECONDS}초 안에 끝나지 않아 실행을 중단했습니다.`);
      }
    }, RUN_TIME_LIMIT_MS);
    stopRef.current = stop;

    worker.onmessage = ({ data }: MessageEvent<RunnerMessage>) => {
      if (data.type === "log") addEntry({ level: data.level, text: data.text });
      if (data.type === "exception") addException(data.text);
      if (data.type === "finished") isFinished = true;
      if (data.type === "limitExceeded") {
        stop();
        addException("로그가 1,000개를 넘어 실행을 중단했습니다.");
      }
    };
    worker.onerror = (event) => addException(event.message);
    worker.postMessage(code);
  };

  return (
    <main className="flex min-h-dvh flex-col gap-6 p-6 sm:px-10 lg:h-dvh">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Console Log Viewer</h1>
        <p className="text-sm text-zinc-600 sm:text-base dark:text-zinc-400">
          함수를 실행하고 {RUN_TIME_LIMIT_SECONDS}초 동안 출력된 console 로그를 표시합니다.
        </p>
      </header>

      <div className="flex flex-wrap gap-3">
        {EXAMPLES.map((example) => (
          <button
            key={example.name}
            type="button"
            className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-xs font-medium transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:hover:bg-zinc-800"
            onClick={() => setCode(example.code)}
          >
            {example.name}
          </button>
        ))}
      </div>

      <div className="grid min-h-0 flex-1 gap-6 lg:grid-cols-2">
        <section className="flex min-h-80 flex-col gap-3">
          <label htmlFor="code" className="text-sm font-medium">
            함수 코드
          </label>
          <textarea
            id="code"
            className="min-h-0 flex-1 resize-none rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 font-mono text-sm outline-none focus:ring-2 focus:ring-zinc-400 dark:border-zinc-800 dark:bg-zinc-900"
            value={code}
            onChange={(event) => setCode(event.target.value)}
            spellCheck={false}
          />
          <button
            type="button"
            onClick={handleRun}
            className="h-10 rounded-md bg-black px-4 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
          >
            실행하기
          </button>
        </section>

        <section className="flex min-h-80 flex-col gap-3">
          <h2 className="text-sm font-medium">
            출력 {isRunning && <span className="text-zinc-500">(실행 중)</span>}
          </h2>
          <ol
            role="log"
            className="min-h-0 flex-1 space-y-1 overflow-y-auto rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 font-mono text-sm dark:border-zinc-800 dark:bg-zinc-900"
          >
            {entries.map((entry, index) => (
              <li
                key={index}
                data-level={entry.level}
                className={`rounded px-2 py-1 break-words whitespace-pre-wrap ${LEVEL_STYLES[entry.level]}`}
              >
                {entry.text}
              </li>
            ))}
          </ol>
        </section>
      </div>
    </main>
  );
}
