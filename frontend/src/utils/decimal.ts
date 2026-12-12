const MILLION = 1_000_000;

/** Reads what people type in Vietnamese: "1,5", "1.500" or "1.5". Undefined when it is not a number. */
export function parseDecimal(text: string): number | undefined {
  const normalized = text
    .trim()
    .replace(/\.(?=\d{3}(\D|$))/g, '')
    .replace(',', '.');
  return /^\d+(\.\d*)?$/.test(normalized) ? Number(normalized) : undefined;
}

/** Whole VND from an amount typed in millions. */
export function parseMillions(text: string): number | undefined {
  const millions = parseDecimal(text);
  return millions === undefined ? undefined : Math.round(millions * MILLION);
}

export const toDecimalText = (value: number) => String(value).replace('.', ',');
export const toMillionsText = (amount: number) => toDecimalText(amount / MILLION);
