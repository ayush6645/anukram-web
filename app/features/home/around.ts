/** A few items with the current one among them, after at most two earlier ones. */
export function around<Item>(items: Item[], current: Item, count: number) {
  const first = Math.max(0, Math.min(items.indexOf(current) - 2, items.length - count));
  return items.slice(first, first + count);
}
