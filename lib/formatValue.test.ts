import assert from "node:assert/strict";
import { test } from "node:test";
import { formatLogArguments, formatValue } from "./formatValue.ts";

test("원시값을 구분해 표시한다", () => {
  assert.equal(formatLogArguments(["합계:", 3, undefined, null, NaN]), "합계: 3 undefined null NaN");
  assert.equal(formatValue({ text: "1", number: 1, big: BigInt(1) }), '{ text: "1", number: 1, big: 1n }');
});

test("Map, Set, Error의 내용을 표시한다", () => {
  assert.equal(formatValue(new Map([["a", 1]])), 'Map(1) { "a" => 1 }');
  assert.equal(formatValue(new Set([1, 2])), "Set(2) { 1, 2 }");
  assert.equal(formatValue(new TypeError("실패")), "TypeError: 실패");
});

test("순환 위치만 표시하고 나머지 값은 유지한다", () => {
  const node: Record<string, unknown> = { id: 1 };
  node.self = node;
  assert.equal(formatValue(node), "{ id: 1, self: [Circular] }");
});

test("순환이 아닌 같은 객체의 반복 참조는 그대로 표시한다", () => {
  const shared = { id: 1 };
  assert.equal(formatValue([shared, shared]), "[ { id: 1 }, { id: 1 } ]");
});

test("긴 객체는 여러 줄로 들여쓴다", () => {
  const text = "가".repeat(60);
  assert.equal(formatValue({ outer: { text } }), `{\n  outer: {\n    text: "${text}"\n  }\n}`);
});
