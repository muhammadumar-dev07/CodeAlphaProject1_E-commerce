(function () {
  const cartRoot = document.getElementById('cart-root');
  const alertContainer = document.getElementById('alert-container');

  function computeTotals(items) {
    const itemsPrice = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
    const shippingPrice = itemsPrice > 100 || itemsPrice === 0 ? 0 : 9.99;
    const totalPrice = itemsPrice + shippingPrice;
    return { itemsPrice, shippingPrice, totalPrice };
  }

  function render(cart) {
    const items = (cart.items || []).filter((i) => i.product);

    if (items.length === 0) {
      cartRoot.innerHTML = `<div class="state-message">Your cart is empty. <a href="/index.html">Start shopping</a>.</div>`;
      return;
    }

    const totals = computeTotals(items);

    cartRoot.innerHTML = `
      <div class="cart-layout">
        <div>
          ${items
            .map(
              (item) => `
            <div class="cart-item" data-product-id="${item.product._id}">
              <img class="cart-item__image" src="${escapeHtml(item.product.imageUrl)}" alt="${escapeHtml(item.product.name)}" />
              <div>
                <div class="cart-item__name">${escapeHtml(item.product.name)}</div>
                <div class="cart-item__unit">${formatCurrency(item.product.price)} each</div>
                <div class="quantity-picker">
                  <button type="button" class="qty-dec" aria-label="Decrease quantity">−</button>
                  <input type="number" class="qty-input" value="${item.quantity}" min="1" max="${item.product.stock}" aria-label="Quantity" />
                  <button type="button" class="qty-inc" aria-label="Increase quantity">+</button>
                </div>
              </div>
              <div class="cart-item__line-total">${formatCurrency(item.product.price * item.quantity)}</div>
              <button class="btn-danger remove-item" aria-label="Remove ${escapeHtml(item.product.name)} from cart">Remove</button>
            </div>`
            )
            .join('')}
        </div>

        <aside class="cart-summary">
          <div class="summary-row"><span>Subtotal</span><span>${formatCurrency(totals.itemsPrice)}</span></div>
          <div class="summary-row"><span>Shipping</span><span>${totals.shippingPrice === 0 ? 'Free' : formatCurrency(totals.shippingPrice)}</span></div>
          <div class="summary-row total"><span>Total</span><span>${formatCurrency(totals.totalPrice)}</span></div>
          <a href="/checkout.html" class="btn btn-primary btn-block">Proceed to checkout</a>
        </aside>
      </div>
    `;

    cartRoot.querySelectorAll('.cart-item').forEach((row) => {
      const productId = row.dataset.productId;
      const qtyInput = row.querySelector('.qty-input');
      const max = Number(qtyInput.max);

      const updateQty = async (newQty) => {
        clearAlert(alertContainer);
        try {
          await api.cart.update(productId, newQty);
          await loadCart();
          renderHeader();
        } catch (err) {
          showAlert(alertContainer, err.message, 'error');
        }
      };

      row.querySelector('.qty-dec').addEventListener('click', () => {
        const newQty = Math.max(1, Number(qtyInput.value) - 1);
        if (newQty !== Number(qtyInput.value)) updateQty(newQty);
      });
      row.querySelector('.qty-inc').addEventListener('click', () => {
        const newQty = Math.min(max, Number(qtyInput.value) + 1);
        if (newQty !== Number(qtyInput.value)) updateQty(newQty);
      });
      qtyInput.addEventListener('change', () => {
        const clamped = Math.min(max, Math.max(1, Number(qtyInput.value) || 1));
        updateQty(clamped);
      });

      row.querySelector('.remove-item').addEventListener('click', async () => {
        clearAlert(alertContainer);
        try {
          await api.cart.remove(productId);
          await loadCart();
          renderHeader();
        } catch (err) {
          showAlert(alertContainer, err.message, 'error');
        }
      });
    });
  }

  async function loadCart() {
    try {
      const res = await api.cart.get();
      render(res.data);
    } catch (err) {
      cartRoot.innerHTML = `<div class="state-message">Couldn't load your cart.</div>`;
    }
  }

  (async () => {
    const user = await requireAuth();
    if (user) loadCart();
  })();
})();
