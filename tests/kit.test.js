const test = require("node:test");
const assert = require("node:assert/strict");

// products.js is a browser script that fills window.SHOP; give it a window to fill.
globalThis.window = {};
require("../products.js");
const shop = window.SHOP;

test("build-your-own discount follows the item count", () => {
  assert.equal(shop.tierFor(3).off, 0);
  assert.equal(shop.tierFor(4).off, 0.1);
  assert.equal(shop.tierFor(7).off, 0.15);
  assert.equal(shop.tierFor(9).off, 0.2);
});

test("discount tiers work in any order", () => {
  const tiers = shop.tiers;
  shop.tiers = [...tiers].reverse();
  try {
    assert.equal(shop.tierFor(9).off, 0.2);
    assert.equal(shop.tierFor(5).off, 0.1);
  } finally {
    shop.tiers = tiers;
  }
});

test("makeKit drops repeats, needs kitMin items and rounds the price", () => {
  const ids = shop.singles.map((s) => s.id);
  assert.equal(shop.makeKit(ids.slice(0, shop.kitMin - 1)), null);
  const four = ids.slice(0, 4);
  const kit = shop.makeKit([...four, four[0]]);
  assert.equal(kit.ids.length, 4);
  const full = four.reduce((sum, id) => sum + shop.singles.find((s) => s.id === id).price, 0);
  assert.equal(kit.mrp, full);
  assert.equal(kit.price, Math.round(full * (1 - shop.tierFor(4).off)));
});
