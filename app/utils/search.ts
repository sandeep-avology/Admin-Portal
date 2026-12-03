export function matchesSearch(query: string, ...values: string[]): boolean {
  const normalizedQuery = query.trim().toLowerCase();
  if (!normalizedQuery) {
    return true;
  }

  return values.some((value) =>
    value.toLowerCase().includes(normalizedQuery),
  );
}
