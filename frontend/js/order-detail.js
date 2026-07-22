(function () {
  const root = document.getElementById('order-root');
  const params = new URLSearchParams(window.location.search);
  const orderId = params.get('id');
  const isFresh = params.get('fresh') === '1';
  const checkIcon =
    '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>';

  function render(order) {
    root.innerHTML = `
      ${
        isFresh
          ? `<div class="confirmation-card">
               <div class="confirmation-icon">${checkIcon}</div>
               <h1>Order confirmed</h1>
               <p>Thanks — your order has been placed successfully.</p>
               <p class="order-row__meta">Confirmation #${order._id.slice(-8).toUpperCase()} · Transaction ${escapeHtml(order.paymentResult.transactionId)}</p>
             </div>`
          : `<h1>Order #${order._id.slice(-8).toUpperCase()} ${statusBadge(order.orderStatus)}</h1>`
      }

      <div class="cart-layout">
        <div>
          <div class="order-detail__section-title">Items</div>
          ${order.items
            .map(
              (item) => `
            <div class="cart-item order-item">
              <img class="cart-item__image" src="${escapeHtml(item.imageUrl)}" alt="${escapeHtml(item.name)}" />
              <div>
                <div class="cart-item__name">${escapeHtml(item.name)}</div>
                <div class="cart-item__unit">Qty ${item.quantity}</div>
              </div>
              <div class="cart-item__line-total">${formatCurrency(item.price * item.quantity)}</div>
            </div>`
            )
            .join('')}
        </div>

        <aside class="cart-summary">
          <h2>Summary</h2>
          <div class="summary-row"><span>Subtotal</span><span>${formatCurrency(order.itemsPrice)}</span></div>
          <div class="summary-row"><span>Shipping</span><span>${order.shippingPrice === 0 ? 'Free' : formatCurrency(order.shippingPrice)}</span></div>
          <div class="summary-row total"><span>Total</span><span>${formatCurrency(order.totalPrice)}</span></div>

          <div class="order-detail__section-title">Shipping to</div>
          <p class="address-block">
            ${escapeHtml(order.shippingAddress.street)}<br />
            ${escapeHtml(order.shippingAddress.city)}, ${escapeHtml(order.shippingAddress.state)} ${escapeHtml(order.shippingAddress.postalCode)}<br />
            ${escapeHtml(order.shippingAddress.country)}
          </p>

          <div class="order-detail__section-title">Payment</div>
          <p class="address-block">Card ending in ${escapeHtml(order.paymentResult.last4 || '----')}<br />Status: ${escapeHtml(order.paymentResult.status)}</p>

          <a href="/index.html" class="btn btn-outline btn-block">Continue shopping</a>
        </aside>
      </div>
    `;
  }

  async function init() {
    const user = await requireAuth();
    if (!user) return;

    if (!orderId) {
      root.innerHTML = `<div class="state-message">No order specified.</div>`;
      return;
    }

    try {
      const res = await api.orders.get(orderId);
      render(res.data);
    } catch (err) {
      root.innerHTML = `<div class="state-message">Order not found.</div>`;
    }
  }

  init();
})();
