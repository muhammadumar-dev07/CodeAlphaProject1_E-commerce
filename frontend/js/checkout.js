(function () {
  const root = document.getElementById('checkout-root');
  const alertContainer = document.getElementById('alert-container');
  const stepsRoot = document.getElementById('wizard-steps');

  const STEPS = [
    { key: 'address', label: 'Address' },
    { key: 'payment', label: 'Payment' },
    { key: 'review', label: 'Review' },
  ];

  const checkIcon =
    '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>';

  const state = {
    stepIndex: 0,
    cart: null,
    user: null,
    address: null,
    payment: null,
  };

  function computeTotals(items) {
    const itemsPrice = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
    const shippingPrice = itemsPrice > 100 || itemsPrice === 0 ? 0 : 9.99;
    const totalPrice = itemsPrice + shippingPrice;
    return { itemsPrice, shippingPrice, totalPrice };
  }

  function renderSteps() {
    stepsRoot.innerHTML = STEPS.map((step, i) => {
      const status = i < state.stepIndex ? 'done' : i === state.stepIndex ? 'active' : '';
      const dotContent = i < state.stepIndex ? checkIcon : i + 1;
      return `
        <li class="wizard-step ${status}">
          <span class="wizard-step__dot">${dotContent}</span>
          <span class="wizard-step__label">${step.label}</span>
        </li>
        ${i < STEPS.length - 1 ? '<li class="wizard-connector" aria-hidden="true"></li>' : ''}
      `;
    }).join('');
  }

  function goToStep(index) {
    state.stepIndex = index;
    renderSteps();
    renderCurrentStep();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderAddressStep() {
    const addr = state.address || state.user.address || {};
    root.innerHTML = `
      <div class="wizard-panel">
        <form id="address-form" novalidate>
          <div class="form-group">
            <label for="street">Street address</label>
            <input id="street" name="street" required value="${escapeHtml(addr.street || '')}" />
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="city">City</label>
              <input id="city" name="city" required value="${escapeHtml(addr.city || '')}" />
            </div>
            <div class="form-group">
              <label for="state">State</label>
              <input id="state" name="state" required value="${escapeHtml(addr.state || '')}" />
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="postalCode">Postal code</label>
              <input id="postalCode" name="postalCode" required value="${escapeHtml(addr.postalCode || '')}" />
            </div>
            <div class="form-group">
              <label for="country">Country</label>
              <input id="country" name="country" required value="${escapeHtml(addr.country || '')}" />
            </div>
          </div>
          <div class="wizard-actions">
            <span></span>
            <button type="submit" class="btn btn-primary">Continue to payment</button>
          </div>
        </form>
      </div>
    `;

    document.getElementById('address-form').addEventListener('submit', (e) => {
      e.preventDefault();
      clearAlert(alertContainer);
      const formData = new FormData(e.target);
      const address = {
        street: formData.get('street').trim(),
        city: formData.get('city').trim(),
        state: formData.get('state').trim(),
        postalCode: formData.get('postalCode').trim(),
        country: formData.get('country').trim(),
      };
      if (Object.values(address).some((v) => !v)) {
        showAlert(alertContainer, 'Please fill in every address field.', 'error');
        return;
      }
      state.address = address;
      goToStep(1);
    });
  }

  function renderPaymentStep() {
    const payment = state.payment || {};
    root.innerHTML = `
      <div class="wizard-panel">
        <form id="payment-form" novalidate>
          <div class="form-group">
            <label for="cardName">Name on card</label>
            <input id="cardName" name="cardName" required value="${escapeHtml(payment.cardName || state.user.name || '')}" />
          </div>
          <div class="form-group">
            <label for="cardNumber">Card number</label>
            <input id="cardNumber" name="cardNumber" required inputmode="numeric" placeholder="4242 4242 4242 4242" autocomplete="off" value="${escapeHtml(payment.cardNumber || '')}" />
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="expiry">Expiry (MM/YY)</label>
              <input id="expiry" name="expiry" required placeholder="12/28" autocomplete="off" value="${escapeHtml(payment.expiry || '')}" />
            </div>
            <div class="form-group">
              <label for="cvv">CVV</label>
              <input id="cvv" name="cvv" required inputmode="numeric" placeholder="123" autocomplete="off" value="${escapeHtml(payment.cvv || '')}" />
            </div>
          </div>
          <p class="form-hint">Enter any 13–19 digit card number. A card ending in 0002 will be declined for testing.</p>
          <div class="wizard-actions">
            <button type="button" class="btn btn-outline" id="payment-back-btn">Back</button>
            <button type="submit" class="btn btn-primary">Review order</button>
          </div>
        </form>
      </div>
    `;

    document.getElementById('payment-back-btn').addEventListener('click', () => goToStep(0));

    document.getElementById('payment-form').addEventListener('submit', (e) => {
      e.preventDefault();
      clearAlert(alertContainer);
      const formData = new FormData(e.target);
      const payment = {
        cardName: formData.get('cardName').trim(),
        cardNumber: formData.get('cardNumber').replace(/\s+/g, ''),
        expiry: formData.get('expiry').trim(),
        cvv: formData.get('cvv').trim(),
      };

      if (!payment.cardName || !payment.cardNumber || !payment.expiry || !payment.cvv) {
        showAlert(alertContainer, 'Please fill in every payment field.', 'error');
        return;
      }
      if (!/^\d{13,19}$/.test(payment.cardNumber)) {
        showAlert(alertContainer, 'Card number must be 13–19 digits.', 'error');
        return;
      }
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(payment.expiry)) {
        showAlert(alertContainer, 'Expiry must be in MM/YY format.', 'error');
        return;
      }
      if (!/^\d{3,4}$/.test(payment.cvv)) {
        showAlert(alertContainer, 'CVV must be 3–4 digits.', 'error');
        return;
      }

      state.payment = payment;
      goToStep(2);
    });
  }

  function renderReviewStep() {
    const items = (state.cart.items || []).filter((i) => i.product);
    const totals = computeTotals(items);
    const addr = state.address;
    const pay = state.payment;

    root.innerHTML = `
      <div class="wizard-panel">
        <div class="cart-layout">
          <div>
            <div class="review-block">
              <div class="review-block__header">
                <h3>Shipping address</h3>
                <button type="button" class="review-block__edit" data-step="0">Edit</button>
              </div>
              <p>${escapeHtml(addr.street)}<br />${escapeHtml(addr.city)}, ${escapeHtml(addr.state)} ${escapeHtml(addr.postalCode)}<br />${escapeHtml(addr.country)}</p>
            </div>

            <div class="review-block">
              <div class="review-block__header">
                <h3>Payment</h3>
                <button type="button" class="review-block__edit" data-step="1">Edit</button>
              </div>
              <p>${escapeHtml(pay.cardName)} · Card ending in ${escapeHtml(pay.cardNumber.slice(-4))}<br />Expires ${escapeHtml(pay.expiry)}</p>
            </div>

            <div class="review-block">
              <div class="review-block__header">
                <h3>Items</h3>
              </div>
              ${items
                .map(
                  (item) => `
                <div class="summary-row"><span>${escapeHtml(item.product.name)} × ${item.quantity}</span><span>${formatCurrency(item.product.price * item.quantity)}</span></div>`
                )
                .join('')}
            </div>
          </div>

          <aside class="cart-summary">
            <h2>Order total</h2>
            <div class="summary-row"><span>Subtotal</span><span>${formatCurrency(totals.itemsPrice)}</span></div>
            <div class="summary-row"><span>Shipping</span><span>${totals.shippingPrice === 0 ? 'Free' : formatCurrency(totals.shippingPrice)}</span></div>
            <div class="summary-row total"><span>Total</span><span>${formatCurrency(totals.totalPrice)}</span></div>
            <button type="button" class="btn btn-primary btn-block" id="place-order-btn">Place order</button>
            <button type="button" class="btn btn-outline btn-block" id="review-back-btn">Back</button>
          </aside>
        </div>
      </div>
    `;

    document.getElementById('review-back-btn').addEventListener('click', () => goToStep(1));
    root.querySelectorAll('.review-block__edit').forEach((btn) => {
      btn.addEventListener('click', () => goToStep(Number(btn.dataset.step)));
    });

    document.getElementById('place-order-btn').addEventListener('click', async (e) => {
      clearAlert(alertContainer);
      const btn = e.currentTarget;
      btn.disabled = true;
      btn.innerHTML = '<span class="spinner"></span> Processing payment…';

      try {
        const res = await api.orders.checkout({
          shippingAddress: state.address,
          paymentDetails: state.payment,
        });
        window.location.href = `/order-detail.html?id=${res.data._id}&fresh=1`;
      } catch (err) {
        showAlert(alertContainer, err.message, 'error');
        btn.disabled = false;
        btn.textContent = 'Place order';
      }
    });
  }

  function renderCurrentStep() {
    if (state.cart.items.filter((i) => i.product).length === 0) {
      stepsRoot.style.display = 'none';
      root.innerHTML = `<div class="state-message">Your cart is empty. <a href="/index.html">Start shopping</a>.</div>`;
      return;
    }
    const renderers = [renderAddressStep, renderPaymentStep, renderReviewStep];
    renderers[state.stepIndex]();
  }

  async function init() {
    const user = await requireAuth();
    if (!user) return;
    state.user = user;

    try {
      const res = await api.cart.get();
      state.cart = res.data;
      renderSteps();
      renderCurrentStep();
    } catch (err) {
      root.innerHTML = `<div class="state-message">Couldn't load your cart.</div>`;
    }
  }

  init();
})();
