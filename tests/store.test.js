const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {
  GroceryStore,
  ValidationError,
  calculateBill,
  calculateDiscountPercent,
} = require('../lib/store');
const { createAppServer } = require('../server');

function createTempStorePath() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gsa-test-'));
  return path.join(dir, 'store.json');
}

test('loads all 16 default C-project grocery products', () => {
  const store = new GroceryStore(createTempStorePath());
  const state = store.getFullState();
  assert.equal(state.products.length, 16);
  assert.equal(state.products[0].id, 101);
  assert.equal(state.products[0].name, 'Basmati Rice');
  assert.equal(state.products[15].id, 116);
  assert.equal(state.products[15].name, 'Bath Soap');
});

test('computes slab discounts accurately (0%, 5%, 10%)', () => {
  assert.equal(calculateDiscountPercent(0), 0);
  assert.equal(calculateDiscountPercent(499.99), 0);
  assert.equal(calculateDiscountPercent(500), 5);
  assert.equal(calculateDiscountPercent(999.99), 5);
  assert.equal(calculateDiscountPercent(1000), 10);
  assert.equal(calculateDiscountPercent(1140), 10);

  // Sample from README: 4x Basmati Rice (480) + 2x Coffee (360) + 2x Toor Dal (300) = 1140 -> 10% off -> 1026
  const bill = calculateBill([
    { productId: 101, name: 'Basmati Rice', unit: '1 kg', price: 120, quantity: 4 },
    { productId: 112, name: 'Coffee Powder', unit: '200 g', price: 180, quantity: 2 },
    { productId: 103, name: 'Toor Dal', unit: '1 kg', price: 150, quantity: 2 },
  ]);
  assert.equal(bill.totalItems, 8);
  assert.equal(bill.subtotal, 1140);
  assert.equal(bill.discountPercent, 10);
  assert.equal(bill.discountAmount, 114);
  assert.equal(bill.finalTotal, 1026);
});

test('validates cart quantities (1..100) and invalid product IDs', () => {
  const store = new GroceryStore(createTempStorePath());

  assert.throws(() => store.addToCart(999, 1), ValidationError);
  assert.throws(() => store.addToCart(101, 0), ValidationError);
  assert.throws(() => store.addToCart(101, -2), ValidationError);
  assert.throws(() => store.addToCart(101, 101), ValidationError);
  assert.throws(() => store.addToCart(101, 2.5), ValidationError);

  const state1 = store.addToCart(101, 3);
  assert.equal(state1.cart.length, 1);
  assert.equal(state1.cart[0].quantity, 3);

  const state2 = store.addToCart(101, 2);
  assert.equal(state2.cart[0].quantity, 5);
  assert.equal(state2.cart[0].itemTotal, 600);
  assert.equal(state2.bill.discountPercent, 5);
  assert.equal(state2.bill.finalTotal, 570);
});

test('checkout generates sequential receipt numbers, clears cart, and supports reorder', () => {
  const store = new GroceryStore(createTempStorePath());
  assert.throws(() => store.checkout(), ValidationError);

  store.addToCart(101, 4);
  store.addToCart(112, 2);
  store.addToCart(103, 2);

  const { order, state } = store.checkout({ customerName: 'Aarav', paymentMethod: 'UPI' });
  assert.equal(order.receiptNo, 'GSA-0001');
  assert.equal(order.customerName, 'Aarav');
  assert.equal(order.paymentMethod, 'UPI');
  assert.equal(order.bill.finalTotal, 1026);
  assert.match(order.textReceipt, /OFFICIAL CASH RECEIPT/);
  assert.match(order.textReceipt, /GSA-0001/);
  assert.equal(state.cart.length, 0);
  assert.equal(state.nextReceiptNo, 'GSA-0002');

  const reordered = store.reorder('GSA-0001');
  assert.equal(reordered.addedCount, 3);
  assert.equal(reordered.state.cart.length, 3);
});

test('catalog CRUD updates cart prices and supports resetting to 16 defaults', () => {
  const store = new GroceryStore(createTempStorePath());
  const added = store.addProduct({ name: 'Organic Honey', unit: '500 g', price: 240, category: 'General' });
  assert.equal(added.id, 117);

  store.addToCart(117, 2);
  store.updateProduct(117, { price: 250 });
  assert.equal(store.getFullState().cart[0].itemTotal, 500);

  const resetState = store.resetDefaultCatalog();
  assert.equal(resetState.products.length, 16);
  assert.equal(resetState.cart.length, 0);
});

test('HTTP server serves UI and A-to-Z REST API with no login required', async () => {
  const server = createAppServer({ dataFilePath: createTempStorePath() });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const health = await healthRes.json();
    assert.equal(health.authRequired, false);

    const htmlRes = await fetch(`${baseUrl}/`);
    assert.equal(htmlRes.status, 200);
    const html = await htmlRes.text();
    assert.match(html, /Grocery Shopping Assistant/);

    const addRes = await fetch(`${baseUrl}/api/cart/items`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId: 112, quantity: 3 }),
    });
    assert.equal(addRes.status, 200);
    const addJson = await addRes.json();
    assert.equal(addJson.state.bill.subtotal, 540);
    assert.equal(addJson.state.bill.discountPercent, 5);

    const checkoutRes = await fetch(`${baseUrl}/api/checkout`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ paymentMethod: 'Cash' }),
    });
    assert.equal(checkoutRes.status, 201);
    const checkoutJson = await checkoutRes.json();
    assert.equal(checkoutJson.order.receiptNo, 'GSA-0001');
    assert.equal(checkoutJson.order.bill.finalTotal, 513);

    const txtRes = await fetch(`${baseUrl}/api/orders/GSA-0001/text`);
    assert.equal(txtRes.status, 200);
    const txt = await txtRes.text();
    assert.match(txt, /FINAL PAYABLE AMOUNT:\s+Rs\.\s+513\.00/);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
