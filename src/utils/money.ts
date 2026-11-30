/** "$29.99", "Item total: $45.98" or "Tax: $3.68" -> the number. */
export function parseMoney(text: string): number {
  const match = /\$\s*(\d+(?:\.\d{1,2})?)/.exec(text);
  if (!match) throw new Error(`No money amount in "${text}"`);
  return Number(match[1]);
}

/** Sum in cents, so 29.99 + 15.99 is exactly 45.98. */
export function sumMoney(values: number[]): number {
  return values.reduce((cents, v) => cents + Math.round(v * 100), 0) / 100;
}
