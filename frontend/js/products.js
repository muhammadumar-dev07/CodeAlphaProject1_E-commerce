(function () {
  const productsRoot = document.getElementById('products-root');
  const skeletonGrid = document.getElementById('skeleton-grid');
  const searchInput = document.getElementById('search-input');
  const categorySelect = document.getElementById('category-select');
  const pagination = document.getElementById('pagination');

  const state = {
    page: 1,
    limit: 12,
    search: '',
    category: '',
  };

  function renderSkeleton() {
    skeletonGrid.innerHTML = Array.from({ length: 8 })
      .map(
        () => `
        <div class="product-card">
          <div class="skeleton skeleton--image"></div>
          <div class="product-card__body">
            <div class="skeleton skeleton--label"></div>
            <div class="skeleton skeleton--title"></div>
            <div class="skeleton skeleton--price"></div>
          </div>
        </div>`
      )
      .join('');
  }

  function buildQuery() {
    const params = new URLSearchParams();
    params.set('page', state.page);
    params.set('limit', state.limit);
    if (state.search) params.set('search', state.search);
    if (state.category) params.set('category', state.category);
    return `?${params.toString()}`;
  }

  const addToCartIcon =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>';

  function renderProducts(products) {
    if (products.length === 0) {
      productsRoot.innerHTML = `<div class="state-message">No products match your search.</div>`;
      return;
    }

    productsRoot.innerHTML = `
      <div class="product-grid">
        ${products
          .map(
            (p, i) => `
          <div class="product-card">
            <a class="product-card__frame" href="/product-details.html?id=${p._id}" aria-label="View ${escapeHtml(p.name)}">
              <span class="product-card__index">N&deg; ${String((state.page - 1) * state.limit + i + 1).padStart(2, '0')}</span>
              <img class="product-card__image" src="${escapeHtml(p.imageUrl)}" alt="${escapeHtml(p.name)}" loading="lazy" />
            </a>
            <button
              type="button"
              class="product-card__quick-add"
              data-product-id="${p._id}"
              data-max="${p.stock}"
              aria-label="Add ${escapeHtml(p.name)} to cart"
              ${p.stock === 0 ? 'disabled' : ''}
            >${addToCartIcon}</button>
            <a class="product-card__body" href="/product-details.html?id=${p._id}">
              <span class="product-card__category">${escapeHtml(p.category)}</span>
              <span class="product-card__name">${escapeHtml(p.name)}</span>
              <span class="product-card__price">${formatCurrency(p.price)}</span>
            </a>
          </div>`
          )
          .join('')}
      </div>
    `;

    productsRoot.querySelectorAll('.product-card__frame').forEach(attachTilt);

    productsRoot.querySelectorAll('.product-card__quick-add').forEach((btn) => {
      btn.addEventListener('click', async (e) => {
        e.preventDefault();
        e.stopPropagation();

        const me = await api.auth.me().catch(() => null);
        if (!me) {
          const next = encodeURIComponent(window.location.pathname + window.location.search);
          window.location.href = `/login.html?next=${next}`;
          return;
        }

        const originalContent = btn.innerHTML;
        btn.disabled = true;
        btn.innerHTML = '<span class="spinner"></span>';

        try {
          await api.cart.add(btn.dataset.productId, 1);
          btn.innerHTML =
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>';
          renderHeader();
          setTimeout(() => {
            btn.innerHTML = originalContent;
            btn.disabled = false;
          }, 1200);
        } catch (err) {
          btn.innerHTML = originalContent;
          btn.disabled = false;
        }
      });
    });
  }

  function renderPagination(pageInfo) {
    if (!pageInfo || pageInfo.totalPages <= 1) {
      pagination.innerHTML = '';
      return;
    }

    let buttons = '';
    for (let i = 1; i <= pageInfo.totalPages; i += 1) {
      buttons += `<button class="btn ${i === pageInfo.page ? 'btn-primary' : 'btn-outline'}" data-page="${i}">${i}</button>`;
    }
    pagination.innerHTML = buttons;

    pagination.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.page = Number(btn.dataset.page);
        loadProducts();
      });
    });
  }

  async function loadCategories() {
    try {
      const res = await api.products.categories();
      const categories = res.data || [];
      categorySelect.innerHTML =
        `<option value="">All categories</option>` +
        categories.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');
    } catch (e) {
      // Non-critical if categories fail to load; search/browse still works.
    }
  }

  async function loadProducts() {
    renderSkeleton();
    try {
      const res = await api.products.list(buildQuery());
      renderProducts(res.data);
      renderPagination(res.pagination);
    } catch (e) {
      productsRoot.innerHTML = `<div class="state-message">Couldn't load products. ${escapeHtml(e.message)}</div>`;
      pagination.innerHTML = '';
    }
  }

  let searchTimeout;
  searchInput.addEventListener('input', () => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
      state.search = searchInput.value.trim();
      state.page = 1;
      loadProducts();
    }, 350);
  });

  categorySelect.addEventListener('change', () => {
    state.category = categorySelect.value;
    state.page = 1;
    loadProducts();
  });

  loadCategories();
  loadProducts();
})();
