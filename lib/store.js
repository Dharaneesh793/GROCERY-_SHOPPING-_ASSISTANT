const fs = require('node:fs');
const path = require('node:path');

const MAX_CART_ITEMS = 30;
const MIN_QTY = 1;
const MAX_QTY = 100;

const DEFAULT_PRODUCTS = [
  { id: 101, name: 'Basmati Rice', unit: '1 kg', price: 120.0, category: 'Grains & Pulses', inStock: true, isDefault: true },
  { id: 102, name: 'Wheat Flour (Atta)', unit: '1 kg', price: 55.0, category: 'Grains & Pulses', inStock: true, isDefault: true },
  { id: 103, name: 'Toor Dal', unit: '1 kg', price: 150.0, category: 'Grains & Pulses', inStock: true, isDefault: true },
  { id: 104, name: 'Sunflower Oil', unit: '1 litre', price: 140.0, category: 'Oils & Essentials', inStock: true, isDefault: true },
  { id: 105, name: 'Sugar', unit: '1 kg', price: 45.0, category: 'Oils & Essentials', inStock: true, isDefault: true },
  { id: 106, name: 'Iodized Salt', unit: '1 kg', price: 25.0, category: 'Oils & Essentials', inStock: true, isDefault: true },
  { id: 107, name: 'Fresh Milk', unit: '1 litre', price: 60.0, category: 'Dairy & Bakery', inStock: true, isDefault: true },
  { id: 108, name: 'Farm Eggs', unit: '1 dozen', price: 78.0, category: 'Dairy & Bakery', inStock: true, isDefault: true },
  { id: 109, name: 'Whole Wheat Bread', unit: '1 pack', price: 40.0, category: 'Dairy & Bakery', inStock: true, isDefault: true },
  { id: 110, name: 'Butter', unit: '100 g', price: 58.0, category: 'Dairy & Bakery', inStock: true, isDefault: true },
  { id: 111, name: 'Tea Powder', unit: '250 g', price: 130.0, category: 'Beverages', inStock: true, isDefault: true },
  { id: 112, name: 'Coffee Powder', unit: '200 g', price: 180.0, category: 'Beverages', inStock: true, isDefault: true },
  { id: 113, name: 'Onions', unit: '1 kg', price: 40.0, category: 'Fresh Produce', inStock: true, isDefault: true },
  { id: 114, name: 'Tomatoes', unit: '1 kg', price: 35.0, category: 'Fresh Produce', inStock: true, isDefault: true },
  { id: 115, name: 'Potatoes', unit: '1 kg', price: 30.0, category: 'Fresh Produce', inStock: true, isDefault: true },
  { id: 116, name: 'Bath Soap', unit: '1 piece', price: 38.0, category: 'Personal Care', inStock: true, isDefault: true },
];

const PRESET_BUNDLES = [
  {
    id: 'bundle-breakfast',
    name: 'Morning Breakfast Combo',
    description: 'Milk, eggs, bread, butter & coffee to start your day.',
    isPreset: true,
    items: [
      { productId: 107, quantity: 2 },
      { productId: 108, quantity: 1 },
      { productId: 109, quantity: 1 },
      { productId: 110, quantity: 1 },
      { productId: 112, quantity: 1 },
    ],
  },
  {
    id: 'bundle-essentials',
    name: 'Weekly Kitchen Essentials',
    description: 'Rice, atta, dal, cooking oil and fresh veggies (unlocks 5% discount).',
    isPreset: true,
    items: [
      { productId: 101, quantity: 2 },
      { productId: 102, quantity: 2 },
      { productId: 103, quantity: 1 },
      { productId: 104, quantity: 1 },
      { productId: 113, quantity: 2 },
      { productId: 114, quantity: 2 },
      { productId: 115, quantity: 2 },
    ],
  },
  {
    id: 'bundle-monthly',
    name: 'Monthly Family Stock-Up',
    description: 'Full pantry bundle engineered to unlock the 10% maximum discount.',
    isPreset: true,
    items: [
      { productId: 101, quantity: 4 },
      { productId: 102, quantity: 3 },
      { productId: 103, quantity: 2 },
      { productId: 104, quantity: 2 },
      { productId: 105, quantity: 2 },
      { productId: 106, quantity: 1 },
      { productId: 111, quantity: 1 },
      { productId: 112, quantity: 1 },
    ],
  },
];

function round2(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function calculateDiscountPercent(subtotal) {
  if (subtotal >= 1000) return 10;
  if (subtotal >= 500) return 5;
  return 0;
}

function calculateBill(cart, products = []) {
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = round2(
    cart.reduce((sum, item) => sum + round2(item.price * item.quantity), 0)
  );
  const discountPercent = calculateDiscountPercent(subtotal);
  const discountAmount = round2((subtotal * discountPercent) / 100);
  const finalTotal = round2(subtotal - discountAmount);

  let nextTierTarget = null;
  let nextTierPercent = null;
  let amountToNextTier = 0;
  let tip = '';

  if (subtotal > 0 && discountPercent === 0) {
    nextTierTarget = 500;
    nextTierPercent = 5;
    amountToNextTier = round2(500 - subtotal);
    tip = `Shop for Rs. ${amountToNextTier.toFixed(2)} more to unlock a 5% discount!`;
  } else if (discountPercent === 5) {
    nextTierTarget = 1000;
    nextTierPercent = 10;
    amountToNextTier = round2(1000 - subtotal);
    tip = `Shop for Rs. ${amountToNextTier.toFixed(2)} more to unlock a 10% discount!`;
  } else if (discountPercent === 10) {
    tip = 'Maximum 10% discount unlocked!';
  }

  const cartIds = new Set(cart.map((c) => c.productId));
  let smartSuggestions = [];
  if (amountToNextTier > 0 && products.length > 0) {
    smartSuggestions = products
      .filter((p) => p.inStock !== false && !cartIds.has(p.id))
      .sort((a, b) => {
        const diffA = Math.abs(a.price - amountToNextTier);
        const diffB = Math.abs(b.price - amountToNextTier);
        return diffA - diffB;
      })
      .slice(0, 3);
  }

  return {
    totalItems,
    subtotal,
    discountPercent,
    discountAmount,
    finalTotal,
    nextTierTarget,
    nextTierPercent,
    amountToNextTier,
    tip,
    smartSuggestions,
  };
}

function formatReceiptNumber(billNumber) {
  return `GSA-${String(billNumber).padStart(4, '0')}`;
}

function formatTextReceipt(order) {
  const lines = [];
  const line68 = '='.repeat(68);
  const dash68 = '-'.repeat(68);

  lines.push(line68);
  lines.push('                     GROCERY SHOPPING ASSISTANT                     ');
  lines.push('                        OFFICIAL CASH RECEIPT                       ');
  lines.push(line68);
  lines.push(`Receipt No. : ${order.receiptNo}`);
  lines.push(`Customer    : ${order.customerName || 'Walk-in Customer'}`);
  lines.push(`Payment     : ${order.paymentMethod || 'Cash'}`);
  lines.push(`Date        : ${new Date(order.createdAt).toLocaleString('en-IN')}`);
  lines.push(dash68);
  lines.push(
    `${'No.'.padEnd(4)} ${'Item Name'.padEnd(22)} ${'Unit'.padEnd(9)} ${'Rate(Rs.)'.padStart(9)} ${'Qty'.padStart(5)} ${'Amount(Rs.)'.padStart(12)}`
  );
  lines.push(dash68);

  order.items.forEach((item, index) => {
    const no = String(index + 1).padEnd(4);
    const name = String(item.name).slice(0, 22).padEnd(22);
    const unit = String(item.unit).slice(0, 9).padEnd(9);
    const rate = item.price.toFixed(2).padStart(9);
    const qty = String(item.quantity).padStart(5);
    const amount = item.itemTotal.toFixed(2).padStart(12);
    lines.push(`${no} ${name} ${unit} ${rate} ${qty} ${amount}`);
  });

  lines.push(dash68);
  lines.push(`${'Total Items Purchased:'.padEnd(48)} ${String(order.bill.totalItems).padStart(5)}`);
  lines.push(`${'Subtotal:'.padEnd(48)} Rs. ${order.bill.subtotal.toFixed(2).padStart(10)}`);
  lines.push(
    `${'Discount:'.padEnd(38)} (${String(order.bill.discountPercent).padStart(2)}%)   - Rs. ${order.bill.discountAmount.toFixed(2).padStart(10)}`
  );
  lines.push(line68);
  lines.push(`${'FINAL PAYABLE AMOUNT:'.padEnd(48)} Rs. ${order.bill.finalTotal.toFixed(2).padStart(10)}`);
  lines.push(line68);
  lines.push('            Thank you for shopping with us! Visit again!            ');
  lines.push(line68);

  return lines.join('\n');
}

class ValidationError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.name = 'ValidationError';
    this.statusCode = statusCode;
  }
}

class GroceryStore {
  constructor(dataFilePath) {
    this.dataFilePath = dataFilePath;
    this.state = this._loadOrInitialize();
  }

  _defaultState() {
    return {
      products: clone(DEFAULT_PRODUCTS),
      cart: [],
      orders: [],
      savedLists: [],
      nextBillNumber: 1,
    };
  }

  _loadOrInitialize() {
    const dir = path.dirname(this.dataFilePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    if (!fs.existsSync(this.dataFilePath)) {
      const initial = this._defaultState();
      fs.writeFileSync(this.dataFilePath, JSON.stringify(initial, null, 2), 'utf8');
      return initial;
    }

    try {
      const raw = fs.readFileSync(this.dataFilePath, 'utf8');
      const parsed = JSON.parse(raw);
      return {
        products: Array.isArray(parsed.products) ? parsed.products : clone(DEFAULT_PRODUCTS),
        cart: Array.isArray(parsed.cart) ? parsed.cart : [],
        orders: Array.isArray(parsed.orders) ? parsed.orders : [],
        savedLists: Array.isArray(parsed.savedLists) ? parsed.savedLists : [],
        nextBillNumber: Number.isInteger(parsed.nextBillNumber) && parsed.nextBillNumber > 0 ? parsed.nextBillNumber : 1,
      };
    } catch {
      const fallback = this._defaultState();
      fs.writeFileSync(this.dataFilePath, JSON.stringify(fallback, null, 2), 'utf8');
      return fallback;
    }
  }

  _save() {
    const dir = path.dirname(this.dataFilePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(this.dataFilePath, JSON.stringify(this.state, null, 2), 'utf8');
  }

  _validateQty(quantity) {
    const num = Number(quantity);
    if (!Number.isInteger(num) || num < MIN_QTY || num > MAX_QTY) {
      throw new ValidationError(`Invalid quantity! Please enter a whole number between ${MIN_QTY} and ${MAX_QTY}.`);
    }
    return num;
  }

  getSummary() {
    const totalOrders = this.state.orders.length;
    const totalRevenue = round2(this.state.orders.reduce((sum, o) => sum + o.bill.finalTotal, 0));
    const totalDiscountSaved = round2(this.state.orders.reduce((sum, o) => sum + o.bill.discountAmount, 0));
    const totalItemsSold = this.state.orders.reduce((sum, o) => sum + o.bill.totalItems, 0);

    const itemCounts = new Map();
    for (const order of this.state.orders) {
      for (const item of order.items) {
        itemCounts.set(item.name, (itemCounts.get(item.name) || 0) + item.quantity);
      }
    }

    let topProduct = null;
    for (const [name, qty] of itemCounts.entries()) {
      if (!topProduct || qty > topProduct.quantity) {
        topProduct = { name, quantity: qty };
      }
    }

    return {
      totalOrders,
      totalRevenue,
      totalDiscountSaved,
      totalItemsSold,
      topProduct,
    };
  }

  getFullState() {
    const bill = calculateBill(this.state.cart, this.state.products);
    return {
      products: clone(this.state.products),
      cart: clone(this.state.cart),
      bill,
      orders: clone(this.state.orders),
      savedLists: [...clone(PRESET_BUNDLES), ...clone(this.state.savedLists)],
      summary: this.getSummary(),
      nextReceiptNo: formatReceiptNumber(this.state.nextBillNumber),
      limits: {
        maxCartItems: MAX_CART_ITEMS,
        minQuantity: MIN_QTY,
        maxQuantity: MAX_QTY,
      },
    };
  }

  addProduct(input) {
    const name = String(input.name || '').trim();
    const unit = String(input.unit || '').trim();
    const category = String(input.category || 'General').trim() || 'General';
    const price = Number(input.price);

    if (!name || name.length > 40) {
      throw new ValidationError('Product name is required (max 40 characters).');
    }
    if (!unit || unit.length > 20) {
      throw new ValidationError('Product unit is required (max 20 characters, e.g. "1 kg", "500 g").');
    }
    if (!Number.isFinite(price) || price <= 0 || price > 100000) {
      throw new ValidationError('Price must be a valid amount greater than 0.');
    }

    const maxId = this.state.products.reduce((max, p) => Math.max(max, p.id), 100);
    let requestedId = input.id !== undefined && input.id !== '' ? Number(input.id) : maxId + 1;
    if (!Number.isInteger(requestedId) || requestedId <= 0) {
      throw new ValidationError('Product ID must be a positive whole number.');
    }
    if (this.state.products.some((p) => p.id === requestedId)) {
      throw new ValidationError(`Product ID ${requestedId} already exists.`);
    }

    const product = {
      id: requestedId,
      name,
      unit,
      price: round2(price),
      category,
      inStock: input.inStock !== false,
      isDefault: false,
    };

    this.state.products.push(product);
    this._save();
    return clone(product);
  }

  updateProduct(id, updates) {
    const productId = Number(id);
    const index = this.state.products.findIndex((p) => p.id === productId);
    if (index === -1) {
      throw new ValidationError(`Product ID ${productId} not found.`, 404);
    }

    const current = this.state.products[index];
    const name = updates.name !== undefined ? String(updates.name).trim() : current.name;
    const unit = updates.unit !== undefined ? String(updates.unit).trim() : current.unit;
    const category = updates.category !== undefined ? String(updates.category).trim() || 'General' : current.category;
    const price = updates.price !== undefined ? Number(updates.price) : current.price;
    const inStock = updates.inStock !== undefined ? Boolean(updates.inStock) : current.inStock;

    if (!name || name.length > 40) {
      throw new ValidationError('Product name is required (max 40 characters).');
    }
    if (!unit || unit.length > 20) {
      throw new ValidationError('Product unit is required (max 20 characters).');
    }
    if (!Number.isFinite(price) || price <= 0 || price > 100000) {
      throw new ValidationError('Price must be a valid amount greater than 0.');
    }

    const updated = {
      ...current,
      name,
      unit,
      category,
      price: round2(price),
      inStock,
    };
    this.state.products[index] = updated;

    // Keep active cart item synchronized with updated product info
    const cartIndex = this.state.cart.findIndex((c) => c.productId === productId);
    if (cartIndex !== -1) {
      this.state.cart[cartIndex].name = updated.name;
      this.state.cart[cartIndex].unit = updated.unit;
      this.state.cart[cartIndex].price = updated.price;
      this.state.cart[cartIndex].itemTotal = round2(updated.price * this.state.cart[cartIndex].quantity);
    }

    this._save();
    return clone(updated);
  }

  deleteProduct(id) {
    const productId = Number(id);
    const index = this.state.products.findIndex((p) => p.id === productId);
    if (index === -1) {
      throw new ValidationError(`Product ID ${productId} not found.`, 404);
    }

    const [removed] = this.state.products.splice(index, 1);
    this.state.cart = this.state.cart.filter((c) => c.productId !== productId);
    this._save();
    return clone(removed);
  }

  resetDefaultCatalog() {
    this.state.products = clone(DEFAULT_PRODUCTS);
    // Drop any cart items referencing removed custom products and refresh prices
    const productMap = new Map(this.state.products.map((p) => [p.id, p]));
    this.state.cart = this.state.cart
      .filter((c) => productMap.has(c.productId))
      .map((c) => {
        const p = productMap.get(c.productId);
        return {
          productId: p.id,
          name: p.name,
          unit: p.unit,
          price: p.price,
          quantity: c.quantity,
          itemTotal: round2(p.price * c.quantity),
        };
      });
    this._save();
    return this.getFullState();
  }

  addToCart(productIdInput, quantityInput = 1) {
    const productId = Number(productIdInput);
    const quantity = this._validateQty(quantityInput);

    const product = this.state.products.find((p) => p.id === productId);
    if (!product) {
      throw new ValidationError(`Invalid Product ID! No product found with ID ${productId}.`, 404);
    }
    if (product.inStock === false) {
      throw new ValidationError(`'${product.name}' is currently out of stock.`);
    }

    const existing = this.state.cart.find((c) => c.productId === productId);
    if (existing) {
      const nextQty = existing.quantity + quantity;
      if (nextQty > MAX_QTY) {
        throw new ValidationError(`Maximum quantity per product is ${MAX_QTY}. '${existing.name}' already has ${existing.quantity} in cart.`);
      }
      existing.quantity = nextQty;
      existing.itemTotal = round2(existing.price * nextQty);
    } else {
      if (this.state.cart.length >= MAX_CART_ITEMS) {
        throw new ValidationError(`Shopping cart is full! Maximum ${MAX_CART_ITEMS} different items allowed.`);
      }
      this.state.cart.push({
        productId: product.id,
        name: product.name,
        unit: product.unit,
        price: product.price,
        quantity,
        itemTotal: round2(product.price * quantity),
      });
    }

    this._save();
    return this.getFullState();
  }

  updateCartQuantity(productIdInput, quantityInput) {
    const productId = Number(productIdInput);
    const quantity = this._validateQty(quantityInput);

    const existing = this.state.cart.find((c) => c.productId === productId);
    if (!existing) {
      throw new ValidationError(`Product ID ${productId} is not in your shopping cart.`, 404);
    }

    existing.quantity = quantity;
    existing.itemTotal = round2(existing.price * quantity);
    this._save();
    return this.getFullState();
  }

  removeFromCart(productIdInput) {
    const productId = Number(productIdInput);
    const index = this.state.cart.findIndex((c) => c.productId === productId);
    if (index === -1) {
      throw new ValidationError(`Product ID ${productId} is not in your shopping cart.`, 404);
    }

    this.state.cart.splice(index, 1);
    this._save();
    return this.getFullState();
  }

  clearCart() {
    this.state.cart = [];
    this._save();
    return this.getFullState();
  }

  applyBundleItems(items, replaceCart = false) {
    if (!Array.isArray(items) || items.length === 0) {
      throw new ValidationError('Bundle has no items to add.');
    }

    const originalCart = clone(this.state.cart);
    if (replaceCart) {
      this.state.cart = [];
    }

    let addedCount = 0;
    const skipped = [];
    try {
      for (const entry of items) {
        const product = this.state.products.find((p) => p.id === Number(entry.productId));
        if (!product || product.inStock === false) {
          skipped.push(entry.productId);
          continue;
        }
        const qty = this._validateQty(entry.quantity || 1);
        const existing = this.state.cart.find((c) => c.productId === product.id);
        if (existing) {
          existing.quantity = Math.min(MAX_QTY, existing.quantity + qty);
          existing.itemTotal = round2(existing.price * existing.quantity);
        } else {
          if (this.state.cart.length >= MAX_CART_ITEMS) {
            throw new ValidationError(`Shopping cart is full! Maximum ${MAX_CART_ITEMS} different items allowed.`);
          }
          this.state.cart.push({
            productId: product.id,
            name: product.name,
            unit: product.unit,
            price: product.price,
            quantity: qty,
            itemTotal: round2(product.price * qty),
          });
        }
        addedCount++;
      }

      if (addedCount === 0) {
        this.state.cart = originalCart;
        throw new ValidationError('None of the items in this bundle are currently available in the catalog.');
      }

      this._save();
      return { state: this.getFullState(), addedCount, skipped };
    } catch (err) {
      this.state.cart = originalCart;
      throw err;
    }
  }

  saveCurrentCartAsList(name, description = '') {
    if (this.state.cart.length === 0) {
      throw new ValidationError('Your shopping cart is empty. Add items before saving a list.');
    }
    const cleanName = String(name || '').trim();
    if (!cleanName || cleanName.length > 50) {
      throw new ValidationError('List name is required (max 50 characters).');
    }

    const list = {
      id: `list-${Date.now()}`,
      name: cleanName,
      description: String(description || '').trim() || `${this.state.cart.length} saved grocery items`,
      isPreset: false,
      createdAt: new Date().toISOString(),
      items: this.state.cart.map((c) => ({
        productId: c.productId,
        quantity: c.quantity,
      })),
    };

    this.state.savedLists.unshift(list);
    this._save();
    return this.getFullState();
  }

  deleteSavedList(listId) {
    const index = this.state.savedLists.findIndex((l) => l.id === listId);
    if (index === -1) {
      throw new ValidationError('Saved list not found or is a built-in bundle.', 404);
    }
    this.state.savedLists.splice(index, 1);
    this._save();
    return this.getFullState();
  }

  checkout({ customerName = 'Walk-in Customer', paymentMethod = 'Cash' } = {}) {
    if (this.state.cart.length === 0) {
      throw new ValidationError('Your shopping cart is empty. Cannot generate a receipt.');
    }

    const allowedMethods = ['Cash', 'UPI', 'Card'];
    const cleanMethod = allowedMethods.includes(paymentMethod) ? paymentMethod : 'Cash';
    const cleanCustomer = String(customerName || '').trim().slice(0, 50) || 'Walk-in Customer';

    const bill = calculateBill(this.state.cart, this.state.products);
    const billNumber = this.state.nextBillNumber;
    const receiptNo = formatReceiptNumber(billNumber);

    const order = {
      receiptNo,
      billNumber,
      customerName: cleanCustomer,
      paymentMethod: cleanMethod,
      createdAt: new Date().toISOString(),
      items: clone(this.state.cart),
      bill: {
        totalItems: bill.totalItems,
        subtotal: bill.subtotal,
        discountPercent: bill.discountPercent,
        discountAmount: bill.discountAmount,
        finalTotal: bill.finalTotal,
      },
    };
    order.textReceipt = formatTextReceipt(order);

    this.state.orders.unshift(order);
    this.state.nextBillNumber += 1;
    this.state.cart = [];
    this._save();

    return {
      order,
      state: this.getFullState(),
    };
  }

  getOrder(receiptNo) {
    const order = this.state.orders.find((o) => o.receiptNo === receiptNo);
    if (!order) {
      throw new ValidationError(`Receipt ${receiptNo} not found.`, 404);
    }
    return clone(order);
  }

  reorder(receiptNo) {
    const order = this.getOrder(receiptNo);
    return this.applyBundleItems(
      order.items.map((item) => ({ productId: item.productId, quantity: item.quantity })),
      false
    );
  }
}

module.exports = {
  DEFAULT_PRODUCTS,
  PRESET_BUNDLES,
  MAX_CART_ITEMS,
  MIN_QTY,
  MAX_QTY,
  ValidationError,
  GroceryStore,
  calculateBill,
  calculateDiscountPercent,
  formatReceiptNumber,
  formatTextReceipt,
};
