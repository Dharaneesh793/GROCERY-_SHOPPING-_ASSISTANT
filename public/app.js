(() => {
  const MAX_CART_ITEMS = 30;
  const MIN_QTY = 1;
  const MAX_QTY = 100;
  const STORAGE_KEY = 'gsa_standalone_state_v1';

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

  const state = {
    app: null,
    standaloneMode: false,
    activeTab: 'shop',
    searchQuery: '',
    category: 'All',
    letterFilter: 'All',
    sortBy: 'az',
    paymentMethod: 'Cash',
    currentReceipt: null,
    receiptView: 'formatted',
  };

  const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

  function clone(val) {
    return JSON.parse(JSON.stringify(val));
  }

  function round2(value) {
    return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
  }

  function formatReceiptNumber(billNumber) {
    return `GSA-${String(billNumber).padStart(4, '0')}`;
  }

  function calculateDiscountPercent(subtotal) {
    if (subtotal >= 1000) return 10;
    if (subtotal >= 500) return 5;
    return 0;
  }

  function calculateBillLocal(cart, products) {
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
        .sort((a, b) => Math.abs(a.price - amountToNextTier) - Math.abs(b.price - amountToNextTier))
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

  function formatTextReceiptLocal(order) {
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

  /* Standalone Browser Store (used automatically when opened via file:// or static hosting) */
  const localStore = {
    _readRaw() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && Array.isArray(parsed.products) && parsed.products.length > 0) {
            return {
              products: parsed.products,
              cart: Array.isArray(parsed.cart) ? parsed.cart : [],
              orders: Array.isArray(parsed.orders) ? parsed.orders : [],
              savedLists: Array.isArray(parsed.savedLists) ? parsed.savedLists : [],
              nextBillNumber:
                Number.isInteger(parsed.nextBillNumber) && parsed.nextBillNumber > 0
                  ? parsed.nextBillNumber
                  : 1,
            };
          }
        }
      } catch {
        // Ignore storage read errors
      }
      const initial = {
        products: clone(DEFAULT_PRODUCTS),
        cart: [],
        orders: [],
        savedLists: [],
        nextBillNumber: 1,
      };
      this._writeRaw(initial);
      return initial;
    },

    _writeRaw(data) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      } catch {
        // Ignore storage quota errors
      }
    },

    _buildFullState(raw) {
      const bill = calculateBillLocal(raw.cart, raw.products);
      const totalOrders = raw.orders.length;
      const totalRevenue = round2(raw.orders.reduce((s, o) => s + o.bill.finalTotal, 0));
      const totalDiscountSaved = round2(raw.orders.reduce((s, o) => s + o.bill.discountAmount, 0));
      const totalItemsSold = raw.orders.reduce((s, o) => s + o.bill.totalItems, 0);

      const counts = new Map();
      for (const order of raw.orders) {
        for (const item of order.items) {
          counts.set(item.name, (counts.get(item.name) || 0) + item.quantity);
        }
      }
      let topProduct = null;
      for (const [name, quantity] of counts.entries()) {
        if (!topProduct || quantity > topProduct.quantity) {
          topProduct = { name, quantity };
        }
      }

      return {
        products: clone(raw.products),
        cart: clone(raw.cart),
        bill,
        orders: clone(raw.orders),
        savedLists: [...clone(PRESET_BUNDLES), ...clone(raw.savedLists)],
        summary: { totalOrders, totalRevenue, totalDiscountSaved, totalItemsSold, topProduct },
        nextReceiptNo: formatReceiptNumber(raw.nextBillNumber),
        limits: { maxCartItems: MAX_CART_ITEMS, minQuantity: MIN_QTY, maxQuantity: MAX_QTY },
      };
    },

    _validateQty(qty) {
      const num = Number(qty);
      if (!Number.isInteger(num) || num < MIN_QTY || num > MAX_QTY) {
        throw new Error(`Invalid quantity! Please enter a whole number between ${MIN_QTY} and ${MAX_QTY}.`);
      }
      return num;
    },

    handle(url, options = {}) {
      const method = (options.method || 'GET').toUpperCase();
      const body = options.body ? JSON.parse(options.body) : {};
      const raw = this._readRaw();

      if (url === '/api/state' && method === 'GET') {
        return this._buildFullState(raw);
      }

      if (url === '/api/products' && method === 'POST') {
        const name = String(body.name || '').trim();
        const unit = String(body.unit || '').trim();
        const category = String(body.category || 'General').trim() || 'General';
        const price = Number(body.price);
        if (!name || name.length > 40) throw new Error('Product name is required (max 40 characters).');
        if (!unit || unit.length > 20) throw new Error('Product unit is required (max 20 characters).');
        if (!Number.isFinite(price) || price <= 0 || price > 100000) {
          throw new Error('Price must be a valid amount greater than 0.');
        }
        const maxId = raw.products.reduce((m, p) => Math.max(m, p.id), 100);
        const id = body.id !== undefined && body.id !== '' ? Number(body.id) : maxId + 1;
        if (!Number.isInteger(id) || id <= 0) throw new Error('Product ID must be a positive whole number.');
        if (raw.products.some((p) => p.id === id)) throw new Error(`Product ID ${id} already exists.`);
        const product = { id, name, unit, price: round2(price), category, inStock: body.inStock !== false, isDefault: false };
        raw.products.push(product);
        this._writeRaw(raw);
        return { product, state: this._buildFullState(raw) };
      }

      if (url === '/api/products/reset' && method === 'POST') {
        raw.products = clone(DEFAULT_PRODUCTS);
        const map = new Map(raw.products.map((p) => [p.id, p]));
        raw.cart = raw.cart
          .filter((c) => map.has(c.productId))
          .map((c) => {
            const p = map.get(c.productId);
            return { productId: p.id, name: p.name, unit: p.unit, price: p.price, quantity: c.quantity, itemTotal: round2(p.price * c.quantity) };
          });
        this._writeRaw(raw);
        return { state: this._buildFullState(raw) };
      }

      const prodMatch = url.match(/^\/api\/products\/(\d+)$/);
      if (prodMatch) {
        const id = Number(prodMatch[1]);
        const idx = raw.products.findIndex((p) => p.id === id);
        if (idx === -1) throw new Error(`Product ID ${id} not found.`);
        if (method === 'PUT' || method === 'PATCH') {
          const cur = raw.products[idx];
          const updated = {
            ...cur,
            name: body.name !== undefined ? String(body.name).trim() : cur.name,
            unit: body.unit !== undefined ? String(body.unit).trim() : cur.unit,
            category: body.category !== undefined ? String(body.category).trim() || 'General' : cur.category,
            price: body.price !== undefined ? round2(Number(body.price)) : cur.price,
            inStock: body.inStock !== undefined ? Boolean(body.inStock) : cur.inStock,
          };
          raw.products[idx] = updated;
          const cIdx = raw.cart.findIndex((c) => c.productId === id);
          if (cIdx !== -1) {
            raw.cart[cIdx] = { ...raw.cart[cIdx], name: updated.name, unit: updated.unit, price: updated.price, itemTotal: round2(updated.price * raw.cart[cIdx].quantity) };
          }
          this._writeRaw(raw);
          return { product: updated, state: this._buildFullState(raw) };
        }
        if (method === 'DELETE') {
          const [removed] = raw.products.splice(idx, 1);
          raw.cart = raw.cart.filter((c) => c.productId !== id);
          this._writeRaw(raw);
          return { removed, state: this._buildFullState(raw) };
        }
      }

      if (url === '/api/cart/items' && method === 'POST') {
        const productId = Number(body.productId);
        const quantity = this._validateQty(body.quantity ?? 1);
        const product = raw.products.find((p) => p.id === productId);
        if (!product) throw new Error(`Invalid Product ID! No product found with ID ${productId}.`);
        if (product.inStock === false) throw new Error(`'${product.name}' is currently out of stock.`);
        const existing = raw.cart.find((c) => c.productId === productId);
        if (existing) {
          const nextQty = existing.quantity + quantity;
          if (nextQty > MAX_QTY) throw new Error(`Maximum quantity per product is ${MAX_QTY}.`);
          existing.quantity = nextQty;
          existing.itemTotal = round2(existing.price * nextQty);
        } else {
          if (raw.cart.length >= MAX_CART_ITEMS) throw new Error(`Shopping cart is full! Maximum ${MAX_CART_ITEMS} different items allowed.`);
          raw.cart.push({ productId: product.id, name: product.name, unit: product.unit, price: product.price, quantity, itemTotal: round2(product.price * quantity) });
        }
        this._writeRaw(raw);
        return { state: this._buildFullState(raw) };
      }

      const cartMatch = url.match(/^\/api\/cart\/items\/(\d+)$/);
      if (cartMatch) {
        const productId = Number(cartMatch[1]);
        const idx = raw.cart.findIndex((c) => c.productId === productId);
        if (idx === -1) throw new Error(`Product ID ${productId} is not in your shopping cart.`);
        if (method === 'PATCH' || method === 'PUT') {
          const qty = this._validateQty(body.quantity);
          raw.cart[idx].quantity = qty;
          raw.cart[idx].itemTotal = round2(raw.cart[idx].price * qty);
          this._writeRaw(raw);
          return { state: this._buildFullState(raw) };
        }
        if (method === 'DELETE') {
          raw.cart.splice(idx, 1);
          this._writeRaw(raw);
          return { state: this._buildFullState(raw) };
        }
      }

      if (url === '/api/cart' && method === 'DELETE') {
        raw.cart = [];
        this._writeRaw(raw);
        return { state: this._buildFullState(raw) };
      }

      if (url === '/api/cart/bundle' && method === 'POST') {
        const allLists = [...PRESET_BUNDLES, ...raw.savedLists];
        const list = allLists.find((l) => l.id === body.listId);
        const items = list ? list.items : body.items;
        if (!Array.isArray(items) || items.length === 0) throw new Error('Bundle has no items to add.');
        if (body.replaceCart) raw.cart = [];
        let addedCount = 0;
        for (const entry of items) {
          const product = raw.products.find((p) => p.id === Number(entry.productId));
          if (!product || product.inStock === false) continue;
          const qty = this._validateQty(entry.quantity || 1);
          const existing = raw.cart.find((c) => c.productId === product.id);
          if (existing) {
            existing.quantity = Math.min(MAX_QTY, existing.quantity + qty);
            existing.itemTotal = round2(existing.price * existing.quantity);
          } else if (raw.cart.length < MAX_CART_ITEMS) {
            raw.cart.push({ productId: product.id, name: product.name, unit: product.unit, price: product.price, quantity: qty, itemTotal: round2(product.price * qty) });
          }
          addedCount++;
        }
        this._writeRaw(raw);
        return { state: this._buildFullState(raw), addedCount };
      }

      if (url === '/api/lists' && method === 'POST') {
        if (raw.cart.length === 0) throw new Error('Your shopping cart is empty.');
        const cleanName = String(body.name || '').trim();
        if (!cleanName) throw new Error('List name is required.');
        raw.savedLists.unshift({
          id: `list-${Date.now()}`,
          name: cleanName,
          description: String(body.description || '').trim() || `${raw.cart.length} saved grocery items`,
          isPreset: false,
          createdAt: new Date().toISOString(),
          items: raw.cart.map((c) => ({ productId: c.productId, quantity: c.quantity })),
        });
        this._writeRaw(raw);
        return { state: this._buildFullState(raw) };
      }

      const listMatch = url.match(/^\/api\/lists\/([^/]+)$/);
      if (listMatch && method === 'DELETE') {
        const listId = decodeURIComponent(listMatch[1]);
        raw.savedLists = raw.savedLists.filter((l) => l.id !== listId);
        this._writeRaw(raw);
        return { state: this._buildFullState(raw) };
      }

      if (url === '/api/checkout' && method === 'POST') {
        if (raw.cart.length === 0) throw new Error('Your shopping cart is empty. Cannot generate a receipt.');
        const bill = calculateBillLocal(raw.cart, raw.products);
        const billNumber = raw.nextBillNumber;
        const receiptNo = formatReceiptNumber(billNumber);
        const order = {
          receiptNo,
          billNumber,
          customerName: String(body.customerName || '').trim().slice(0, 50) || 'Walk-in Customer',
          paymentMethod: ['Cash', 'UPI', 'Card'].includes(body.paymentMethod) ? body.paymentMethod : 'Cash',
          createdAt: new Date().toISOString(),
          items: clone(raw.cart),
          bill: {
            totalItems: bill.totalItems,
            subtotal: bill.subtotal,
            discountPercent: bill.discountPercent,
            discountAmount: bill.discountAmount,
            finalTotal: bill.finalTotal,
          },
        };
        order.textReceipt = formatTextReceiptLocal(order);
        raw.orders.unshift(order);
        raw.nextBillNumber += 1;
        raw.cart = [];
        this._writeRaw(raw);
        return { order, state: this._buildFullState(raw) };
      }

      const reorderMatch = url.match(/^\/api\/orders\/([^/]+)\/reorder$/);
      if (reorderMatch && method === 'POST') {
        const receiptNo = decodeURIComponent(reorderMatch[1]);
        const order = raw.orders.find((o) => o.receiptNo === receiptNo);
        if (!order) throw new Error(`Receipt ${receiptNo} not found.`);
        return this.handle('/api/cart/bundle', {
          method: 'POST',
          body: JSON.stringify({ items: order.items.map((i) => ({ productId: i.productId, quantity: i.quantity })) }),
        });
      }

      throw new Error(`Unsupported local operation: ${method} ${url}`);
    },
  };

  function escapeHtml(value) {
    return String(value ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');
  }

  function formatRs(amount) {
    return `Rs. ${Number(amount || 0).toFixed(2)}`;
  }

  function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 3200);
  }

  async function api(url, options = {}) {
    if (state.standaloneMode || window.location.protocol === 'file:') {
      state.standaloneMode = true;
      return localStore.handle(url, options);
    }

    const response = await fetch(url, {
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
      ...options,
    });
    const text = await response.text();
    let data = {};
    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      throw new Error('Server did not return JSON.');
    }
    if (!response.ok) {
      throw new Error(data.error || `Request failed (${response.status})`);
    }
    return data;
  }

  function setAppState(nextState) {
    state.app = nextState;
    renderAll();
  }

  function getFilteredProducts() {
    if (!state.app) return [];
    const query = state.searchQuery.trim().toLowerCase();

    let list = state.app.products.filter((product) => {
      if (state.category !== 'All' && product.category !== state.category) {
        return false;
      }
      if (state.letterFilter !== 'All') {
        const firstChar = (product.name || '').trim().charAt(0).toUpperCase();
        if (firstChar !== state.letterFilter) return false;
      }
      if (query) {
        const matchName = product.name.toLowerCase().includes(query);
        const matchId = String(product.id).includes(query);
        const matchCategory = (product.category || '').toLowerCase().includes(query);
        if (!matchName && !matchId && !matchCategory) return false;
      }
      return true;
    });

    list = [...list];
    switch (state.sortBy) {
      case 'az':
        list.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'za':
        list.sort((a, b) => b.name.localeCompare(a.name));
        break;
      case 'price-asc':
        list.sort((a, b) => a.price - b.price || a.name.localeCompare(b.name));
        break;
      case 'price-desc':
        list.sort((a, b) => b.price - a.price || a.name.localeCompare(b.name));
        break;
      case 'id':
      default:
        list.sort((a, b) => a.id - b.id);
        break;
    }

    return list;
  }

  function renderNavCounts() {
    if (!state.app) return;
    const totalQty = state.app.bill.totalItems;
    document.getElementById('nav-cart-count').textContent = String(totalQty);
    document.getElementById('nav-lists-count').textContent = String(state.app.savedLists.length);
    document.getElementById('nav-orders-count').textContent = String(state.app.orders.length);
    document.getElementById('nav-catalog-count').textContent = String(state.app.products.length);
    document.getElementById('next-receipt-label').textContent = `Next Receipt: ${state.app.nextReceiptNo}`;
  }

  function renderFilters() {
    if (!state.app) return;
    const categories = ['All', ...new Set(state.app.products.map((p) => p.category || 'General'))];
    if (!categories.includes(state.category)) {
      state.category = 'All';
    }

    const catContainer = document.getElementById('category-pills');
    catContainer.innerHTML = categories
      .map(
        (cat) => `
        <button
          type="button"
          class="filter-pill ${state.category === cat ? 'active' : ''}"
          data-category="${escapeHtml(cat)}"
        >${escapeHtml(cat)}</button>`
      )
      .join('');

    const availableLetters = new Set(
      state.app.products.map((p) => (p.name || '').trim().charAt(0).toUpperCase()).filter(Boolean)
    );

    const azContainer = document.getElementById('az-pills');
    const allBtn = `<button type="button" class="az-pill ${state.letterFilter === 'All' ? 'active' : ''}" data-letter="All">All</button>`;
    const letterBtns = ALPHABET.map((letter) => {
      const hasItems = availableLetters.has(letter);
      return `<button
        type="button"
        class="az-pill ${state.letterFilter === letter ? 'active' : ''}"
        data-letter="${letter}"
        ${hasItems ? '' : 'disabled'}
        title="${hasItems ? `Filter starting with ${letter}` : `No products starting with ${letter}`}"
      >${letter}</button>`;
    }).join('');
    azContainer.innerHTML = allBtn + letterBtns;
  }

  function renderProductGrid() {
    if (!state.app) return;
    const grid = document.getElementById('product-grid');
    const filtered = getFilteredProducts();
    const cartMap = new Map(state.app.cart.map((c) => [c.productId, c]));

    document.getElementById('catalog-showing-text').textContent =
      `Showing ${filtered.length} of ${state.app.products.length} products`;

    if (state.app.products.length === 0) {
      grid.innerHTML = `
        <div class="panel" style="padding: 28px; text-align: center; grid-column: 1 / -1;">
          <p style="font-weight: 700; margin-bottom: 6px;">Catalog has no items</p>
          <p class="panel-sub" style="margin-bottom: 14px;">Restore the 16 default grocery items anytime with one click.</p>
          <button type="button" class="btn btn-primary" id="load-default-items-btn">Load Default 16 Items</button>
        </div>
      `;
      return;
    }

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="panel" style="padding: 28px; text-align: center; grid-column: 1 / -1;">
          <p style="font-weight: 700; margin-bottom: 6px;">No matching grocery items found</p>
          <p class="panel-sub" style="margin-bottom: 14px;">Try clearing your search or A–Z filter.</p>
          <button type="button" class="btn btn-secondary" id="clear-filters-btn">Reset Filters</button>
        </div>
      `;
      return;
    }

    grid.innerHTML = filtered
      .map((product) => {
        const inCartItem = cartMap.get(product.id);
        const outOfStock = product.inStock === false;
        const cardClasses = [
          'product-card',
          inCartItem ? 'in-cart' : '',
          outOfStock ? 'out-of-stock' : '',
        ]
          .filter(Boolean)
          .join(' ');

        const actionHtml = outOfStock
          ? `<button type="button" class="btn btn-ghost btn-block" disabled>Out of Stock</button>`
          : inCartItem
          ? `
            <div class="stepper" data-product-id="${product.id}">
              <button type="button" data-action="dec-cart" data-id="${product.id}" aria-label="Decrease quantity">−</button>
              <span>${inCartItem.quantity} in cart</span>
              <button type="button" data-action="inc-cart" data-id="${product.id}" aria-label="Increase quantity">+</button>
            </div>
          `
          : `
            <input
              type="number"
              class="qty-mini"
              min="1"
              max="100"
              value="1"
              aria-label="Quantity for ${escapeHtml(product.name)}"
              data-qty-input="${product.id}"
            />
            <button
              type="button"
              class="btn btn-primary"
              style="flex: 1;"
              data-action="add-to-cart"
              data-id="${product.id}"
            >Add to Cart</button>
          `;

        return `
          <article class="${cardClasses}">
            <div>
              <div class="product-top">
                <span class="id-tag">#${product.id}</span>
                <span class="cat-tag">${escapeHtml(product.category || 'General')}</span>
              </div>
              <h3 class="product-title">${escapeHtml(product.name)}</h3>
              <p class="product-unit">Unit: ${escapeHtml(product.unit)}</p>
            </div>

            <div>
              <div class="product-price-row" style="margin-bottom: 10px;">
                <span class="product-price">${formatRs(product.price)}</span>
                ${outOfStock ? '<span class="stock-badge-out">Unavailable</span>' : ''}
              </div>
              <div class="product-actions">
                ${actionHtml}
              </div>
            </div>
          </article>
        `;
      })
      .join('');
  }

  function renderCartAndBill() {
    if (!state.app) return;
    const { cart, bill } = state.app;

    const tierBadge = document.getElementById('discount-tier-badge');
    const tipText = document.getElementById('discount-tip-text');
    const meterFill = document.getElementById('meter-fill');
    const suggestionsEl = document.getElementById('smart-suggestions');

    tierBadge.className = 'tier-badge';
    if (bill.discountPercent === 10) {
      tierBadge.classList.add('tier-10');
      tierBadge.textContent = '10% Tier Unlocked';
    } else if (bill.discountPercent === 5) {
      tierBadge.classList.add('tier-5');
      tierBadge.textContent = '5% Tier Unlocked';
    } else {
      tierBadge.textContent = '0% Tier';
    }

    tipText.textContent =
      bill.subtotal === 0
        ? 'Add items worth Rs. 500+ for 5% off or Rs. 1000+ for 10% off.'
        : bill.tip;

    const progressPct = Math.min(100, Math.round((bill.subtotal / 1000) * 100));
    meterFill.style.width = `${progressPct}%`;

    if (bill.smartSuggestions && bill.smartSuggestions.length > 0 && bill.subtotal > 0) {
      suggestionsEl.innerHTML = bill.smartSuggestions
        .map(
          (p) => `
          <button
            type="button"
            class="suggest-chip"
            data-action="quick-add-suggestion"
            data-id="${p.id}"
            title="Add 1 x ${escapeHtml(p.name)} (${formatRs(p.price)})"
          >+ ${escapeHtml(p.name)} (${formatRs(p.price)})</button>`
        )
        .join('');
    } else {
      suggestionsEl.innerHTML = '';
    }

    const listEl = document.getElementById('cart-items-list');
    if (cart.length === 0) {
      listEl.innerHTML = `
        <div class="cart-empty">
          <strong>Your shopping cart is empty.</strong>
          <p style="margin-top: 4px;">Pick products from the catalog or load a starter bundle.</p>
        </div>
      `;
    } else {
      listEl.innerHTML = cart
        .map(
          (item) => `
          <div class="cart-item">
            <div class="cart-item-top">
              <div>
                <div class="cart-item-name">${escapeHtml(item.name)}</div>
                <div class="cart-item-meta">#${item.productId} · ${escapeHtml(item.unit)} · ${formatRs(item.price)}</div>
              </div>
              <button
                type="button"
                class="remove-btn"
                data-action="remove-cart"
                data-id="${item.productId}"
                title="Remove from cart"
              >Remove</button>
            </div>
            <div class="cart-item-controls">
              <div class="cart-qty-box">
                <button type="button" data-action="dec-cart" data-id="${item.productId}" aria-label="Decrease">−</button>
                <input
                  type="number"
                  min="1"
                  max="100"
                  value="${item.quantity}"
                  data-action="set-cart-qty"
                  data-id="${item.productId}"
                  aria-label="Quantity for ${escapeHtml(item.name)}"
                />
                <button type="button" data-action="inc-cart" data-id="${item.productId}" aria-label="Increase">+</button>
              </div>
              <span class="cart-item-total">${formatRs(item.itemTotal)}</span>
            </div>
          </div>
        `
        )
        .join('');
    }

    document.getElementById('bill-total-items').textContent = String(bill.totalItems);
    document.getElementById('bill-subtotal').textContent = formatRs(bill.subtotal);
    document.getElementById('bill-discount-pct').textContent = `${bill.discountPercent}%`;
    document.getElementById('bill-discount-amt').textContent = `- ${formatRs(bill.discountAmount)}`;
    document.getElementById('bill-final-total').textContent = formatRs(bill.finalTotal);

    document.getElementById('checkout-btn').disabled = cart.length === 0;
    document.getElementById('clear-cart-btn').disabled = cart.length === 0;
    document.getElementById('save-list-btn').disabled = cart.length === 0;
  }

  function renderBundles() {
    if (!state.app) return;
    const grid = document.getElementById('bundles-grid');
    const productMap = new Map(state.app.products.map((p) => [p.id, p]));

    grid.innerHTML = state.app.savedLists
      .map((list) => {
        let estTotal = 0;
        const rowsHtml = list.items
          .map((entry) => {
            const prod = productMap.get(entry.productId);
            if (!prod) {
              return `<li><span>Item #${entry.productId} (unavailable)</span><span>×${entry.quantity}</span></li>`;
            }
            const lineTotal = prod.price * entry.quantity;
            estTotal += lineTotal;
            return `<li><span>${escapeHtml(prod.name)} (${escapeHtml(prod.unit)})</span><span>×${entry.quantity} · ${formatRs(lineTotal)}</span></li>`;
          })
          .join('');

        return `
          <article class="bundle-card">
            <div>
              <div class="product-top" style="margin-bottom: 8px;">
                <span class="cat-tag">${list.isPreset ? 'Starter Bundle' : 'Saved List'}</span>
                <span class="id-tag">Est. ${formatRs(estTotal)}</span>
              </div>
              <h3 style="font-size: 1.05rem; margin-bottom: 4px;">${escapeHtml(list.name)}</h3>
              <p class="panel-sub" style="margin-bottom: 12px;">${escapeHtml(list.description || '')}</p>
              <ul class="bundle-items-preview">${rowsHtml}</ul>
            </div>

            <div class="bundle-actions">
              <button type="button" class="btn btn-primary btn-sm" data-action="load-bundle-add" data-list-id="${escapeHtml(list.id)}">
                + Add to Cart
              </button>
              <button type="button" class="btn btn-secondary btn-sm" data-action="load-bundle-replace" data-list-id="${escapeHtml(list.id)}">
                Replace Cart
              </button>
              ${
                list.isPreset
                  ? ''
                  : `<button type="button" class="btn btn-ghost-danger btn-sm" data-action="delete-list" data-list-id="${escapeHtml(list.id)}">Delete</button>`
              }
            </div>
          </article>
        `;
      })
      .join('');
  }

  function renderHistory() {
    if (!state.app) return;
    const { summary, orders } = state.app;

    document.getElementById('summary-stats').innerHTML = `
      <div class="stat-card">
        <div class="stat-label">Completed Checkouts</div>
        <div class="stat-value">${summary.totalOrders}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Total Sales Revenue</div>
        <div class="stat-value">${formatRs(summary.totalRevenue)}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Customer Discounts Saved</div>
        <div class="stat-value">${formatRs(summary.totalDiscountSaved)}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Top Selling Item</div>
        <div class="stat-value" style="font-size: 1.08rem;">${
          summary.topProduct
            ? `${escapeHtml(summary.topProduct.name)} (${summary.topProduct.quantity})`
            : 'No orders yet'
        }</div>
      </div>
    `;

    const ordersListEl = document.getElementById('orders-list');
    if (orders.length === 0) {
      ordersListEl.innerHTML = `
        <div class="cart-empty">
          <strong>No receipts generated yet.</strong>
          <p style="margin-top: 4px;">Complete a checkout from the Shop &amp; Cart tab to see official receipts here.</p>
        </div>
      `;
      return;
    }

    ordersListEl.innerHTML = orders
      .map(
        (order) => `
        <div class="order-row-card">
          <div>
            <div class="order-title">
              ${escapeHtml(order.receiptNo)} · ${escapeHtml(order.customerName || 'Walk-in Customer')}
            </div>
            <div class="order-meta">
              ${new Date(order.createdAt).toLocaleString('en-IN')} · ${escapeHtml(order.paymentMethod || 'Cash')} ·
              ${order.bill.totalItems} items · Discount ${order.bill.discountPercent}% (-${formatRs(order.bill.discountAmount)})
            </div>
          </div>
          <div class="order-actions">
            <span class="order-amount">${formatRs(order.bill.finalTotal)}</span>
            <button type="button" class="btn btn-secondary btn-sm" data-action="view-receipt" data-receipt="${escapeHtml(order.receiptNo)}">
              View Receipt
            </button>
            <button type="button" class="btn btn-ghost btn-sm" data-action="download-txt" data-receipt="${escapeHtml(order.receiptNo)}">
              .txt
            </button>
            <button type="button" class="btn btn-primary btn-sm" data-action="reorder" data-receipt="${escapeHtml(order.receiptNo)}">
              Reorder
            </button>
          </div>
        </div>
      `
      )
      .join('');
  }

  function renderCatalogManager() {
    if (!state.app) return;
    document.getElementById('inventory-count').textContent = String(state.app.products.length);
    const tbody = document.getElementById('inventory-tbody');
    const sorted = [...state.app.products].sort((a, b) => a.id - b.id);

    tbody.innerHTML = sorted
      .map(
        (p) => `
        <tr>
          <td><span class="id-tag">#${p.id}</span></td>
          <td><strong>${escapeHtml(p.name)}</strong></td>
          <td>${escapeHtml(p.category || 'General')}</td>
          <td>${escapeHtml(p.unit)}</td>
          <td><strong>${p.price.toFixed(2)}</strong></td>
          <td>
            <span class="status-pill ${p.inStock === false ? 'status-out' : 'status-in'}">
              ${p.inStock === false ? 'Out of Stock' : 'In Stock'}
            </span>
          </td>
          <td>
            <div class="table-actions">
              <button type="button" class="btn btn-ghost btn-sm" data-action="edit-product" data-id="${p.id}">Edit</button>
              <button type="button" class="btn btn-ghost-danger btn-sm" data-action="delete-product" data-id="${p.id}">Delete</button>
            </div>
          </td>
        </tr>
      `
      )
      .join('');
  }

  function renderAll() {
    renderNavCounts();
    renderFilters();
    renderProductGrid();
    renderCartAndBill();
    renderBundles();
    renderHistory();
    renderCatalogManager();
  }

  function switchTab(tabName) {
    state.activeTab = tabName;
    document.querySelectorAll('.nav-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === tabName);
    });
    document.querySelectorAll('.tab-panel').forEach((panel) => {
      panel.classList.toggle('active', panel.id === `tab-${tabName}`);
    });
  }

  function downloadTextReceipt(order) {
    if (!order) return;
    if (!state.standaloneMode && window.location.protocol !== 'file:') {
      window.location.href = `/api/orders/${encodeURIComponent(order.receiptNo)}/text`;
      return;
    }
    const text = order.textReceipt || formatTextReceiptLocal(order);
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${order.receiptNo}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function openReceiptModal(order, subtitle = 'Official Cash Receipt generated successfully.') {
    state.currentReceipt = order;
    state.receiptView = 'formatted';

    document.getElementById('receipt-modal-title').textContent = `Official Cash Receipt — ${order.receiptNo}`;
    document.getElementById('receipt-modal-subtitle').textContent = subtitle;

    document.getElementById('receipt-meta').innerHTML = `
      <div><strong>Receipt No.:</strong> ${escapeHtml(order.receiptNo)}</div>
      <div><strong>Date:</strong> ${new Date(order.createdAt).toLocaleString('en-IN')}</div>
      <div><strong>Customer:</strong> ${escapeHtml(order.customerName || 'Walk-in Customer')}</div>
      <div><strong>Payment Mode:</strong> ${escapeHtml(order.paymentMethod || 'Cash')}</div>
    `;

    document.getElementById('receipt-items-tbody').innerHTML = order.items
      .map(
        (item, idx) => `
        <tr>
          <td>${idx + 1}</td>
          <td>${escapeHtml(item.name)}</td>
          <td>${escapeHtml(item.unit)}</td>
          <td class="num">${item.price.toFixed(2)}</td>
          <td class="num">${item.quantity}</td>
          <td class="num">${item.itemTotal.toFixed(2)}</td>
        </tr>
      `
      )
      .join('');

    document.getElementById('receipt-totals').innerHTML = `
      <div class="receipt-total-line">
        <span>Total Items Purchased</span>
        <strong>${order.bill.totalItems}</strong>
      </div>
      <div class="receipt-total-line">
        <span>Subtotal</span>
        <strong>${formatRs(order.bill.subtotal)}</strong>
      </div>
      <div class="receipt-total-line">
        <span>Discount (${order.bill.discountPercent}%)</span>
        <strong>- ${formatRs(order.bill.discountAmount)}</strong>
      </div>
      <div class="receipt-total-line receipt-grand-total">
        <span>FINAL PAYABLE AMOUNT</span>
        <span>${formatRs(order.bill.finalTotal)}</span>
      </div>
    `;

    const textReceipt = order.textReceipt || formatTextReceiptLocal(order);
    document.getElementById('receipt-console-view').textContent = textReceipt;

    const dlLink = document.getElementById('download-receipt-link');
    dlLink.setAttribute('download', `${order.receiptNo}.txt`);
    if (state.standaloneMode || window.location.protocol === 'file:') {
      dlLink.href = `data:text/plain;charset=utf-8,${encodeURIComponent(textReceipt)}`;
    } else {
      dlLink.href = `/api/orders/${encodeURIComponent(order.receiptNo)}/text`;
    }

    updateReceiptViewToggle();
    document.getElementById('receipt-modal').classList.remove('hidden');
  }

  function updateReceiptViewToggle() {
    document.querySelectorAll('[data-receipt-view]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.receiptView === state.receiptView);
    });
    const formattedEl = document.getElementById('receipt-formatted-view');
    const consoleEl = document.getElementById('receipt-console-view');
    formattedEl.classList.toggle('hidden', state.receiptView !== 'formatted');
    consoleEl.classList.toggle('hidden', state.receiptView !== 'console');
  }

  function resetProductForm() {
    document.getElementById('edit-product-id').value = '';
    document.getElementById('product-form-title').textContent = 'Add New Grocery Item';
    document.getElementById('prod-submit-btn').textContent = 'Add Product';
    document.getElementById('prod-cancel-edit-btn').classList.add('hidden');
    document.getElementById('prod-id').disabled = false;
    document.getElementById('product-form').reset();
    document.getElementById('prod-instock').checked = true;
  }

  function startEditProduct(product) {
    document.getElementById('edit-product-id').value = String(product.id);
    document.getElementById('product-form-title').textContent = `Edit Product #${product.id}`;
    document.getElementById('prod-submit-btn').textContent = 'Save Changes';
    document.getElementById('prod-cancel-edit-btn').classList.remove('hidden');

    document.getElementById('prod-id').value = String(product.id);
    document.getElementById('prod-id').disabled = true;
    document.getElementById('prod-name').value = product.name;
    document.getElementById('prod-unit').value = product.unit;
    document.getElementById('prod-price').value = String(product.price);
    document.getElementById('prod-category').value = product.category || 'General';
    document.getElementById('prod-instock').checked = product.inStock !== false;
  }

  async function addToCart(productId, quantity) {
    try {
      const data = await api('/api/cart/items', {
        method: 'POST',
        body: JSON.stringify({ productId, quantity }),
      });
      setAppState(data.state);
      showToast('Added item to cart', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function updateCartQty(productId, nextQty) {
    if (nextQty <= 0) {
      await removeFromCart(productId);
      return;
    }
    try {
      const data = await api(`/api/cart/items/${productId}`, {
        method: 'PATCH',
        body: JSON.stringify({ quantity: nextQty }),
      });
      setAppState(data.state);
    } catch (err) {
      showToast(err.message, 'error');
      renderCartAndBill();
    }
  }

  async function removeFromCart(productId) {
    try {
      const data = await api(`/api/cart/items/${productId}`, { method: 'DELETE' });
      setAppState(data.state);
      showToast('Removed item from cart');
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function resetDefaultCatalog() {
    try {
      const data = await api('/api/products/reset', { method: 'POST' });
      setAppState(data.state);
      resetProductForm();
      showToast('Loaded the 16 default grocery items.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  function bindEvents() {
    document.querySelector('.nav-tabs').addEventListener('click', (e) => {
      const tabBtn = e.target.closest('.nav-tab');
      if (!tabBtn) return;
      switchTab(tabBtn.dataset.tab);
    });

    document.getElementById('search-input').addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      renderProductGrid();
    });

    document.getElementById('sort-select').addEventListener('change', (e) => {
      state.sortBy = e.target.value;
      renderProductGrid();
    });

    document.getElementById('category-pills').addEventListener('click', (e) => {
      const pill = e.target.closest('[data-category]');
      if (!pill) return;
      state.category = pill.dataset.category;
      renderFilters();
      renderProductGrid();
    });

    document.getElementById('az-pills').addEventListener('click', (e) => {
      const pill = e.target.closest('[data-letter]');
      if (!pill || pill.disabled) return;
      state.letterFilter = pill.dataset.letter;
      renderFilters();
      renderProductGrid();
    });

    document.getElementById('product-grid').addEventListener('click', async (e) => {
      if (e.target.closest('#load-default-items-btn')) {
        await resetDefaultCatalog();
        return;
      }

      if (e.target.closest('#clear-filters-btn')) {
        state.searchQuery = '';
        state.category = 'All';
        state.letterFilter = 'All';
        document.getElementById('search-input').value = '';
        renderFilters();
        renderProductGrid();
        return;
      }

      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const productId = Number(btn.dataset.id);
      const action = btn.dataset.action;

      if (action === 'add-to-cart') {
        const input = document.querySelector(`[data-qty-input="${productId}"]`);
        const qty = Number(input ? input.value : 1);
        await addToCart(productId, qty);
      } else if (action === 'inc-cart') {
        const item = state.app.cart.find((c) => c.productId === productId);
        if (item) await updateCartQty(productId, item.quantity + 1);
      } else if (action === 'dec-cart') {
        const item = state.app.cart.find((c) => c.productId === productId);
        if (item) await updateCartQty(productId, item.quantity - 1);
      }
    });

    document.getElementById('smart-suggestions').addEventListener('click', async (e) => {
      const btn = e.target.closest('[data-action="quick-add-suggestion"]');
      if (!btn) return;
      await addToCart(Number(btn.dataset.id), 1);
    });

    document.getElementById('cart-items-list').addEventListener('click', async (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const productId = Number(btn.dataset.id);
      const item = state.app.cart.find((c) => c.productId === productId);
      if (!item) return;

      if (btn.dataset.action === 'inc-cart') {
        await updateCartQty(productId, item.quantity + 1);
      } else if (btn.dataset.action === 'dec-cart') {
        await updateCartQty(productId, item.quantity - 1);
      } else if (btn.dataset.action === 'remove-cart') {
        await removeFromCart(productId);
      }
    });

    document.getElementById('cart-items-list').addEventListener('change', async (e) => {
      const input = e.target.closest('[data-action="set-cart-qty"]');
      if (!input) return;
      await updateCartQty(Number(input.dataset.id), Number(input.value));
    });

    document.getElementById('clear-cart-btn').addEventListener('click', async () => {
      try {
        const data = await api('/api/cart', { method: 'DELETE' });
        setAppState(data.state);
        showToast('Cart cleared');
      } catch (err) {
        showToast(err.message, 'error');
      }
    });

    document.getElementById('payment-pills').addEventListener('click', (e) => {
      const pill = e.target.closest('[data-method]');
      if (!pill) return;
      state.paymentMethod = pill.dataset.method;
      document.querySelectorAll('.pay-pill').forEach((p) => {
        p.classList.toggle('active', p.dataset.method === state.paymentMethod);
      });
    });

    document.getElementById('checkout-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const customerName = document.getElementById('customer-name-input').value.trim();
      try {
        const data = await api('/api/checkout', {
          method: 'POST',
          body: JSON.stringify({
            customerName: customerName || 'Walk-in Customer',
            paymentMethod: state.paymentMethod,
          }),
        });
        setAppState(data.state);
        document.getElementById('customer-name-input').value = '';
        openReceiptModal(data.order, 'Checkout complete! Your cart is now cleared for a new order.');
        showToast(`Receipt ${data.order.receiptNo} generated!`, 'success');
      } catch (err) {
        showToast(err.message, 'error');
      }
    });

    const openSaveModal = () => {
      if (!state.app || state.app.cart.length === 0) {
        showToast('Add items to your cart first before saving a list.', 'error');
        return;
      }
      document.getElementById('save-list-form').reset();
      document.getElementById('save-list-modal').classList.remove('hidden');
      document.getElementById('save-list-name').focus();
    };

    document.getElementById('save-list-btn').addEventListener('click', openSaveModal);
    document.getElementById('open-save-list-modal-btn').addEventListener('click', openSaveModal);
    document.getElementById('close-save-list-modal').addEventListener('click', () => {
      document.getElementById('save-list-modal').classList.add('hidden');
    });
    document.getElementById('cancel-save-list-btn').addEventListener('click', () => {
      document.getElementById('save-list-modal').classList.add('hidden');
    });

    document.getElementById('save-list-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const data = await api('/api/lists', {
          method: 'POST',
          body: JSON.stringify({
            name: document.getElementById('save-list-name').value,
            description: document.getElementById('save-list-desc').value,
          }),
        });
        setAppState(data.state);
        document.getElementById('save-list-modal').classList.add('hidden');
        showToast('Saved current cart as a reusable list!', 'success');
      } catch (err) {
        showToast(err.message, 'error');
      }
    });

    document.getElementById('bundles-grid').addEventListener('click', async (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const listId = btn.dataset.listId;
      const action = btn.dataset.action;

      try {
        if (action === 'load-bundle-add' || action === 'load-bundle-replace') {
          const data = await api('/api/cart/bundle', {
            method: 'POST',
            body: JSON.stringify({
              listId,
              replaceCart: action === 'load-bundle-replace',
            }),
          });
          setAppState(data.state);
          switchTab('shop');
          showToast(`Loaded ${data.addedCount} items into your cart!`, 'success');
        } else if (action === 'delete-list') {
          const data = await api(`/api/lists/${encodeURIComponent(listId)}`, { method: 'DELETE' });
          setAppState(data.state);
          showToast('Deleted saved list');
        }
      } catch (err) {
        showToast(err.message, 'error');
      }
    });

    document.getElementById('orders-list').addEventListener('click', async (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const receiptNo = btn.dataset.receipt;
      if (btn.dataset.action === 'view-receipt') {
        const order = state.app.orders.find((o) => o.receiptNo === receiptNo);
        if (order) {
          openReceiptModal(order, `Viewing archived receipt ${order.receiptNo}`);
        }
      } else if (btn.dataset.action === 'download-txt') {
        const order = state.app.orders.find((o) => o.receiptNo === receiptNo);
        if (order) downloadTextReceipt(order);
      } else if (btn.dataset.action === 'reorder') {
        try {
          const data = await api(`/api/orders/${encodeURIComponent(receiptNo)}/reorder`, { method: 'POST' });
          setAppState(data.state);
          switchTab('shop');
          showToast(`Loaded items from ${receiptNo} into cart!`, 'success');
        } catch (err) {
          showToast(err.message, 'error');
        }
      }
    });

    document.getElementById('product-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const editId = document.getElementById('edit-product-id').value;
      const payload = {
        name: document.getElementById('prod-name').value,
        unit: document.getElementById('prod-unit').value,
        price: Number(document.getElementById('prod-price').value),
        category: document.getElementById('prod-category').value,
        inStock: document.getElementById('prod-instock').checked,
      };
      const customIdVal = document.getElementById('prod-id').value.trim();
      if (!editId && customIdVal) {
        payload.id = Number(customIdVal);
      }

      try {
        const data = editId
          ? await api(`/api/products/${editId}`, { method: 'PUT', body: JSON.stringify(payload) })
          : await api('/api/products', { method: 'POST', body: JSON.stringify(payload) });

        setAppState(data.state);
        resetProductForm();
        showToast(editId ? 'Product updated!' : 'New product added to catalog!', 'success');
      } catch (err) {
        showToast(err.message, 'error');
      }
    });

    document.getElementById('prod-cancel-edit-btn').addEventListener('click', resetProductForm);

    document.getElementById('inventory-tbody').addEventListener('click', async (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const id = Number(btn.dataset.id);
      if (btn.dataset.action === 'edit-product') {
        const product = state.app.products.find((p) => p.id === id);
        if (product) startEditProduct(product);
      } else if (btn.dataset.action === 'delete-product') {
        try {
          const data = await api(`/api/products/${id}`, { method: 'DELETE' });
          setAppState(data.state);
          if (document.getElementById('edit-product-id').value === String(id)) {
            resetProductForm();
          }
          showToast(`Deleted product #${id}`);
        } catch (err) {
          showToast(err.message, 'error');
        }
      }
    });

    document.getElementById('reset-catalog-btn').addEventListener('click', resetDefaultCatalog);

    document.querySelector('.receipt-view-switch').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-receipt-view]');
      if (!btn) return;
      state.receiptView = btn.dataset.receiptView;
      updateReceiptViewToggle();
    });

    const closeReceipt = () => {
      document.getElementById('receipt-modal').classList.add('hidden');
    };
    document.getElementById('close-receipt-modal').addEventListener('click', closeReceipt);
    document.getElementById('new-order-btn').addEventListener('click', () => {
      closeReceipt();
      switchTab('shop');
    });

    document.getElementById('print-receipt-btn').addEventListener('click', () => {
      window.print();
    });

    document.getElementById('copy-receipt-btn').addEventListener('click', async () => {
      if (!state.currentReceipt) return;
      try {
        await navigator.clipboard.writeText(state.currentReceipt.textReceipt || '');
        showToast('Receipt text copied to clipboard!', 'success');
      } catch {
        showToast('Could not access clipboard automatically.', 'error');
      }
    });
  }

  async function init() {
    bindEvents();
    try {
      if (window.location.protocol === 'file:') {
        throw new Error('Opened directly as file');
      }
      const initial = await api('/api/state');
      if (!initial || !Array.isArray(initial.products) || initial.products.length === 0) {
        const reset = await api('/api/products/reset', { method: 'POST' });
        setAppState(reset.state);
        return;
      }
      setAppState(initial);
    } catch {
      state.standaloneMode = true;
      const fallback = localStore.handle('/api/state', { method: 'GET' });
      setAppState(fallback);
    }
  }

  init();
})();
