export type Product = { id: string; name: string; price: number };
export type Cart = Record<string, number>; // product id -> quantity

export const products: Product[] = [
  { id: "apple", name: "Apple", price: 1 },
  { id: "book", name: "Book", price: 12 },
];

export const countItems = (cart: Cart) => Object.values(cart).reduce((a, b) => a + b, 0);
export const total = (cart: Cart) => products.reduce((sum, p) => sum + p.price * (cart[p.id] ?? 0), 0);
