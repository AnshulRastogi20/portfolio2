/** Only in the test shop (docs/checkout.md), which looks like the real site: says so where someone would pay or open an order. */
export const TestShopNote = () => (
  <p role="note" className="mb-8 rounded-2xl border border-border bg-card p-4 text-base">
    This is a test shop. No real money, no real files, no real booking. The real site is{" "}
    <a href="https://www.sightofanshul.com/products" className="link">www.sightofanshul.com</a>.
  </p>
);
