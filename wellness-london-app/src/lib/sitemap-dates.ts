/** Only accept explicit checked/published dates; never manufacture today's date. */
export function explicitContentDate(value?: string): Date | undefined {
  if (!value) return undefined;
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})(?:T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z)?$/);
  if (!match) return undefined;
  const date = new Date(value);
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== match[0].slice(0, 10)) return undefined;
  return date;
}

const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export function explicitPriceCheckDate(notes?: string): Date | undefined {
  const match = notes?.match(/\b(?:offer|price|pricing) checked (\d{1,2}) ([A-Za-z]+) (\d{4})\b/i);
  if (!match) return undefined;
  const month = months.findIndex((name) => name.toLowerCase() === match[2].toLowerCase());
  if (month < 0) return undefined;
  return explicitContentDate(`${match[3]}-${String(month + 1).padStart(2, "0")}-${match[1].padStart(2, "0")}`);
}

export function latestContentDate(...dates: (Date | undefined)[]): Date | undefined {
  return dates.reduce<Date | undefined>((latest, date) => date && (!latest || date > latest) ? date : latest, undefined);
}
