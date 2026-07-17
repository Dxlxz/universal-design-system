/** In-memory demo store — replace with Postgres in real apps. */

export type Item = {
  id: string;
  name: string;
  createdAt: string;
};

const items = new Map<string, Item>();

export function listItems(): Item[] {
  return Array.from(items.values()).sort((a, b) =>
    a.createdAt < b.createdAt ? 1 : -1,
  );
}

export function createItem(name: string): Item {
  const item: Item = {
    id: crypto.randomUUID(),
    name,
    createdAt: new Date().toISOString(),
  };
  items.set(item.id, item);
  return item;
}

export function getItem(id: string): Item | undefined {
  return items.get(id);
}
