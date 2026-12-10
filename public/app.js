(() => {
  const state = {
    app: null,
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
    const response = await fetch(url, {
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
      ...options,
    });
    const data = await response.json().catch(() => ({}));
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

    // Discount meter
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

    // Cart items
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

    // Bill Summary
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
            <a class="btn btn-ghost btn-sm" href="/api/orders/${encodeURIComponent(order.receiptNo)}/text" download>
              .txt
            </a>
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

    document.getElementById('receipt-console-view').textContent = order.textReceipt || '';
    const dlLink = document.getElementById('download-receipt-link');
    dlLink.href = `/api/orders/${encodeURIComponent(order.receiptNo)}/text`;
    dlLink.setAttribute('download', `${order.receiptNo}.txt`);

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

  function bindEvents() {
    // Tab navigation
    document.querySelector('.nav-tabs').addEventListener('click', (e) => {
      const tabBtn = e.target.closest('.nav-tab');
      if (!tabBtn) return;
      switchTab(tabBtn.dataset.tab);
    });

    // Search & sort
    document.getElementById('search-input').addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      renderProductGrid();
    });

    document.getElementById('sort-select').addEventListener('change', (e) => {
      state.sortBy = e.target.value;
      renderProductGrid();
    });

    // Category & A-Z filters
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

    // Product grid actions
    document.getElementById('product-grid').addEventListener('click', async (e) => {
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

    // Smart suggestions & cart item actions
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

    // Payment pills
    document.getElementById('payment-pills').addEventListener('click', (e) => {
      const pill = e.target.closest('[data-method]');
      if (!pill) return;
      state.paymentMethod = pill.dataset.method;
      document.querySelectorAll('.pay-pill').forEach((p) => {
        p.classList.toggle('active', p.dataset.method === state.paymentMethod);
      });
    });

    // Checkout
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

    // Save List modal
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

    // Bundles grid actions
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

    // Orders history actions
    document.getElementById('orders-list').addEventListener('click', async (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const receiptNo = btn.dataset.receipt;
      if (btn.dataset.action === 'view-receipt') {
        const order = state.app.orders.find((o) => o.receiptNo === receiptNo);
        if (order) {
          openReceiptModal(order, `Viewing archived receipt ${order.receiptNo}`);
        }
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

    // Catalog manager form & table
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

    document.getElementById('reset-catalog-btn').addEventListener('click', async () => {
      try {
        const data = await api('/api/products/reset', { method: 'POST' });
        setAppState(data.state);
        resetProductForm();
        showToast('Catalog restored to the default 16 grocery items.', 'success');
      } catch (err) {
        showToast(err.message, 'error');
      }
    });

    // Receipt modal events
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
      const initial = await api('/api/state');
      setAppState(initial);
    } catch (err) {
      showToast(`Failed to load store data: ${err.message}`, 'error');
    }
  }

  init();
})();
