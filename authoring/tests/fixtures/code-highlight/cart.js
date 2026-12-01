// Cart totals ( comment
const prices = [12, 30, 4.5];
const total = prices.filter((p) => p > 10).reduce((sum, p) => sum + p, 0);
const label = `Total: ${total.toFixed(2)} (${prices.length} items ${`nested ${"}"}`})`;
const pattern = /[(\]]+/g;
const half = total / 2 / (prices.length);
export function describe({ name, qty = 1 }) {
  return { name, qty, text: 'say "hi" (later)' };
}
