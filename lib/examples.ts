export const EXAMPLES = [
  {
    name: "기본",
    code: `function example() {
  const doubled = [1, 2, 3, 4].map((n) => n * 2);
  console.log("doubled:", doubled);
  console.warn("경고");
  console.error("오류");
}`,
  },
  {
    name: "비동기",
    code: `async function example() {
  setTimeout(() => console.log("3. setTimeout"), 0);
  console.log("1. 시작");
  await null;
  console.log("2. await 이후");
}`,
  },
  {
    name: "자료형",
    code: `function example() {
  const node = { id: 1 };
  node.self = node;
  console.log(node);
  console.log(new Map([["a", 1]]), new Set([1, 2]));
  console.log({ empty: undefined, notNumber: NaN });
}`,
  },
  {
    name: "예외",
    code: `function example() {
  console.log("예외 이전 로그");
  null.property;
}`,
  },
];
