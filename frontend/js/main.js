function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str ?? '';
  return div.innerHTML;
}

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
}

function qs(selector, scope = document) {
  return scope.querySelector(selector);
}

function showAlert(container, message, type = 'error') {
  if (!container) return;
  container.innerHTML = `<div class="alert alert-${type}" role="alert">${escapeHtml(message)}</div>`;
}

function clearAlert(container) {
  if (container) container.innerHTML = '';
}

async function getCartCount() {
  try {
    const res = await api.cart.get();
    const items = (res.data && res.data.items) || [];
    return items.reduce((sum, item) => sum + item.quantity, 0);
  } catch (e) {
    return 0;
  }
}

function statusBadge(status) {
  const label = status.charAt(0).toUpperCase() + status.slice(1);
  return `<span class="badge badge-${escapeHtml(status)}">${escapeHtml(label)}</span>`;
}

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function attachTilt(el, maxDeg = 7) {
  if (!el || prefersReducedMotion || 'ontouchstart' in window) return;

  el.addEventListener('mousemove', (e) => {
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.transform = `perspective(900px) rotateX(${(-py * maxDeg).toFixed(2)}deg) rotateY(${(px * maxDeg).toFixed(2)}deg)`;
  });

  el.addEventListener('mouseleave', () => {
    el.style.transform = '';
  });
}

async function renderHeader() {
  const headerRoot = document.getElementById('site-header');
  if (!headerRoot) return;

  const currentPath = window.location.pathname;
  const isActive = (path) => (currentPath === path ? ' class="active"' : '');

  let user = null;
  try {
    const res = await api.auth.me();
    user = res.data;
  } catch (e) {
    user = null;
  }

  let cartCount = 0;
  if (user) {
    cartCount = await getCartCount();
  }

  headerRoot.innerHTML = `
    <div class="header-inner">
      <a href="/index.html" class="logo">
        <span class="logo__mark" aria-hidden="true">S</span>
        <span class="logo__word">ShopDemo</span>
      </a>
      <button type="button" class="nav-toggle" id="nav-toggle" aria-label="Toggle menu" aria-expanded="false" aria-controls="nav-links">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
      </button>
      <nav>
        <ul class="nav-links" id="nav-links">
          <li><a href="/index.html"${isActive('/index.html')}>Shop</a></li>
          ${
            user
              ? `<li><a href="/orders.html"${isActive('/orders.html')}>My Orders</a></li>
                 <li><a href="/cart.html"${isActive('/cart.html')}>Cart${cartCount > 0 ? ` <span class="cart-badge">${cartCount}</span>` : ''}</a></li>
                 <li><button id="logout-btn">Log out (${escapeHtml(user.name.split(' ')[0])})</button></li>`
              : `<li><a href="/login.html"${isActive('/login.html')}>Log in</a></li>
                 <li><a href="/register.html" class="btn btn-outline btn-sm">Sign up</a></li>`
          }
        </ul>
      </nav>
    </div>
  `;

  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
      try {
        await api.auth.logout();
      } finally {
        window.location.href = '/index.html';
      }
    });
  }

  const navToggle = document.getElementById('nav-toggle');
  const navLinks = document.getElementById('nav-links');
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });
  }
}

async function requireAuth() {
  try {
    const res = await api.auth.me();
    return res.data;
  } catch (e) {
    const next = encodeURIComponent(window.location.pathname + window.location.search);
    window.location.href = `/login.html?next=${next}`;
    return null;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  renderHeader();
  const yearEl = document.getElementById('footer-year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
});
