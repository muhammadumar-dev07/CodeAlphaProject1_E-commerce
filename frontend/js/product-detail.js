(function () {
  const root = document.getElementById('product-root');
  const alertContainer = document.getElementById('alert-container');
  const params = new URLSearchParams(window.location.search);
  const productId = params.get('id');

  function render(product) {
    const breadcrumbCurrent = document.getElementById('breadcrumb-current');
    if (breadcrumbCurrent) breadcrumbCurrent.textContent = product.name;
    document.title = `ShopDemo — ${product.name}`;

    root.innerHTML = `
      <div class="product-detail">
        <div class="product-detail__image">
          <img src="${escapeHtml(product.imageUrl)}" alt="${escapeHtml(product.name)}" />
        </div>
        <div>
          <span class="product-detail__category">${escapeHtml(product.category)}</span>
          <h1>${escapeHtml(product.name)}</h1>
          <p class="product-detail__description">${escapeHtml(product.description)}</p>
          <div class="product-detail__price">${formatCurrency(product.price)}</div>
          <span class="product-detail__stock${product.stock === 0 ? ' out' : ''}">${product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}</span>

          <div class="quantity-picker" role="group" aria-label="Select quantity">
            <button type="button" id="qty-dec" aria-label="Decrease quantity">−</button>
            <input type="number" id="qty-input" value="1" min="1" max="${product.stock}" aria-label="Quantity" />
            <button type="button" id="qty-inc" aria-label="Increase quantity">+</button>
          </div>

          <button class="btn btn-primary" id="add-to-cart-btn" ${product.stock === 0 ? 'disabled' : ''}>
            ${product.stock === 0 ? 'Out of stock' : 'Add to cart'}
          </button>
        </div>
      </div>
    `;

    const qtyInput = document.getElementById('qty-input');
    attachTilt(document.querySelector('.product-detail__image'), 5);
    document.getElementById('qty-dec').addEventListener('click', () => {
      qtyInput.value = Math.max(1, Number(qtyInput.value) - 1);
    });
    document.getElementById('qty-inc').addEventListener('click', () => {
      qtyInput.value = Math.min(product.stock, Number(qtyInput.value) + 1);
    });

    document.getElementById('add-to-cart-btn').addEventListener('click', async (e) => {
      const btn = e.currentTarget;
      clearAlert(alertContainer);

      try {
        const me = await api.auth.me().catch(() => null);
        if (!me) {
          const next = encodeURIComponent(window.location.pathname + window.location.search);
          window.location.href = `/login.html?next=${next}`;
          return;
        }

        btn.disabled = true;
        btn.innerHTML = '<span class="spinner"></span> Adding…';

        await api.cart.add(product._id, Number(qtyInput.value));
        showAlert(alertContainer, 'Added to cart.', 'success');
        renderHeader();
        btn.innerHTML =
          '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg> Added';
        setTimeout(() => {
          btn.disabled = false;
          btn.textContent = 'Add to cart';
        }, 1300);
        return;
      } catch (err) {
        showAlert(alertContainer, err.message, 'error');
        btn.disabled = false;
        btn.textContent = 'Add to cart';
      }
    });
  }

  async function init() {
    if (!productId) {
      root.innerHTML = `<div class="state-message">No product specified.</div>`;
      return;
    }

    try {
      const res = await api.products.get(productId);
      render(res.data);
    } catch (err) {
      root.innerHTML = `<div class="state-message">Product not found.</div>`;
    }
  }

  init();
})();
