export type ItemCategory = "gift" | "consumable" | "other";

export type ItemDef = {
  id: string;
  name: string;
  category: ItemCategory;
  price: number;
  shop?: "florist" | "plush" | "food";
};

export type ItemStack = { id: string; qty: number };

export const ITEMS: ItemDef[] = [
  { id: "daisy", name: "Daisy bunch", category: "gift", price: 8, shop: "florist" },
  { id: "blue-bouquet", name: "Blue bouquet", category: "gift", price: 14, shop: "florist" },
  { id: "rose", name: "Single rose", category: "gift", price: 6, shop: "florist" },
  { id: "plush-bear", name: "Little bear", category: "gift", price: 12, shop: "plush" },
  { id: "plush-fox", name: "Fox plush", category: "gift", price: 12, shop: "plush" },
  { id: "plush-bunny", name: "Bunny plush", category: "gift", price: 10, shop: "plush" },
  { id: "pretzel", name: "Soft pretzel", category: "consumable", price: 4, shop: "food" },
  { id: "lemonade", name: "Lemonade", category: "consumable", price: 3, shop: "food" },
  { id: "cafe-pastry", name: "Day-old pastry", category: "consumable", price: 3 },
  { id: "home-meal", name: "Home-cooked plate", category: "consumable", price: 0 },
];

/** What each person actually likes. A liked gift is worth more. */
export const GIFT_LIKES: Record<string, string[]> = {
  marlowe: ["rose", "plush-bear"],
  wren: ["daisy"],
  saoirse: ["plush-fox"],
  vera: ["rose"],
  lucia: ["blue-bouquet", "plush-bunny"],
};

/** What using a consumable does to your needs. */
export const ITEM_USE: Record<string, Partial<Record<"energy" | "hunger" | "hygiene" | "fun", number>>> = {
  pretzel: { hunger: 20, fun: 3 },
  lemonade: { hunger: 5, energy: 5, fun: 4 },
  "cafe-pastry": { hunger: 25, fun: 2 },
  "home-meal": { hunger: 45, energy: 5, fun: 3 },
};

export function itemById(id: string): ItemDef | undefined {
  return ITEMS.find((item) => item.id === id);
}

export function itemName(id: string): string {
  return itemById(id)?.name ?? id;
}

export function itemCategory(id: string): ItemCategory {
  return itemById(id)?.category ?? "other";
}

export function shopItems(shop: "florist" | "plush" | "food"): ItemDef[] {
  return ITEMS.filter((item) => item.shop === shop);
}

export function addStack(inventory: ItemStack[], id: string, qty = 1): ItemStack[] {
  const next = inventory.map((row) => ({ ...row }));
  const found = next.find((row) => row.id === id);
  if (found) found.qty += qty;
  else next.push({ id, qty });
  return next.filter((row) => row.qty > 0);
}

export function takeStack(inventory: ItemStack[], id: string): ItemStack[] {
  return addStack(inventory, id, -1);
}
