import { formatLogArguments, formatValue } from "./formatValue";

export const CONSOLE_LEVELS = ["log", "info", "debug", "warn", "error"] as const;
export type ConsoleLevel = (typeof CONSOLE_LEVELS)[number];

export type RunnerMessage =
  | { type: "log"; level: ConsoleLevel; text: string }
  | { type: "exception"; text: string }
  | { type: "finished" }
  | { type: "limitExceeded" };

const MAX_LOG_COUNT = 1000;
let logCount = 0;

const send = (message: RunnerMessage) => self.postMessage(message);
const sendException = (error: unknown) => send({ type: "exception", text: formatValue(error) });

for (const level of CONSOLE_LEVELS) {
  const originalMethod = console[level];
  console[level] = (...args: unknown[]) => {
    logCount += 1;
    if (logCount === MAX_LOG_COUNT + 1) send({ type: "limitExceeded" });
    if (logCount > MAX_LOG_COUNT) return;

    send({ type: "log", level, text: formatLogArguments(args) });
    originalMethod(...args);
  };
}

self.addEventListener("unhandledrejection", (event) => {
  event.preventDefault();
  sendException(event.reason);
});

self.addEventListener("message", async ({ data: code }: MessageEvent<string>) => {
  try {
    const userFunction = new Function(`return (${code}\n);`)();
    if (typeof userFunction !== "function") {
      throw new Error("코드가 함수가 아닙니다. function으로 함수를 정의해 주세요.");
    }
    await userFunction();
  } catch (error) {
    sendException(error);
  }
  send({ type: "finished" });
});
