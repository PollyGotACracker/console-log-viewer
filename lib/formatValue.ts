const INDENT = "  ";
const SINGLE_LINE_LIMIT = 60;

function wrapItems(open: string, items: string[], close: string): string {
  if (items.length === 0) return open + close;

  const singleLine = `${open} ${items.join(", ")} ${close}`;
  if (singleLine.length <= SINGLE_LINE_LIMIT && !singleLine.includes("\n")) {
    return singleLine;
  }

  const lines = items.map((item) => INDENT + item.replaceAll("\n", `\n${INDENT}`));
  return `${open}\n${lines.join(",\n")}\n${close}`;
}

function formatObject(value: object, ancestors: object[]): string {
  if (ancestors.includes(value)) return "[Circular]";
  if (value instanceof Error) return `${value.name}: ${value.message}`;
  if (value instanceof Date || value instanceof RegExp) return String(value);

  const nextAncestors = [...ancestors, value];
  const format = (child: unknown) => formatValue(child, nextAncestors);

  if (Array.isArray(value)) {
    return wrapItems("[", Array.from(value, format), "]");
  }
  if (value instanceof Map) {
    const items = Array.from(value, ([key, item]) => `${format(key)} => ${format(item)}`);
    return wrapItems(`Map(${value.size}) {`, items, "}");
  }
  if (value instanceof Set) {
    return wrapItems(`Set(${value.size}) {`, Array.from(value, format), "}");
  }

  const className = Object.getPrototypeOf(value)?.constructor?.name;
  const prefix = className && className !== "Object" ? `${className} ` : "";
  const items = Object.entries(value).map(([key, item]) => `${key}: ${format(item)}`);
  return wrapItems(`${prefix}{`, items, "}");
}

export function formatValue(value: unknown, ancestors: object[] = []): string {
  if (typeof value === "string") return JSON.stringify(value);
  if (typeof value === "bigint") return `${value}n`;
  if (typeof value === "function") return `[Function: ${value.name || "anonymous"}]`;
  if (typeof value === "object" && value !== null) return formatObject(value, ancestors);
  return String(value);
}

export function formatLogArguments(args: unknown[]): string {
  return args.map((arg) => (typeof arg === "string" ? arg : formatValue(arg))).join(" ");
}
