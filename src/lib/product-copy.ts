const FILLER = [
  /perfect for any home/i,
  /makes a great gift/i,
  /great gift/i,
  /high[- ]quality materials?/i,
  /perfect for bedrooms/i,
  /incredible space[- ]saving/i,
];

export function isFillerCopy(value: string): boolean {
  return FILLER.some((pattern) => pattern.test(value));
}

export function trimFillerDescription(description: string): string {
  return description
    .split(/(?<=\.)\s+/)
    .filter((sentence) => sentence.trim() && !isFillerCopy(sentence))
    .join(" ")
    .trim();
}

export function usefulDetails(details: string[] | undefined): string[] {
  return (details ?? []).filter((detail) => !isFillerCopy(detail));
}
