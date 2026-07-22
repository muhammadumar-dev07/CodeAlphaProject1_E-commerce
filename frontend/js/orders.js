(function () {
  const root = document.getElementById('orders-root');

  function render(orders) {
    if (orders.length === 0) {
      root.innerHTML = `<div class="state-message">You haven't placed any orders yet. <a href="/index.html">Start shopping</a>.</div>`;
      return;
    }

    root.innerHTML = orders
      .map(
        (order) => `
      <a href="/order-detail.html?id=${order._id}" class="order-row">
        <div>
          <div class="order-row__id">#${order._id.slice(-8).toUpperCase()}</div>
          <div class="order-row__meta">${new Date(order.createdAt).toLocaleDateString()} · ${order.items.length} item(s)</div>
        </div>
        <div class="order-row__total">${formatCurrency(order.totalPrice)}</div>
        ${statusBadge(order.orderStatus)}
      </a>`
      )
      .join('');
  }

  async function init() {
    const user = await requireAuth();
    if (!user) return;

    try {
      const res = await api.orders.myOrders();
      render(res.data);
    } catch (err) {
      root.innerHTML = `<div class="state-message">Couldn't load your orders.</div>`;
    }
  }

  init();
})();
