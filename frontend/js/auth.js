(function () {
  const alertContainer = document.getElementById('alert-container');

  function getNextUrl() {
    const params = new URLSearchParams(window.location.search);
    const next = params.get('next');
    return next ? decodeURIComponent(next) : '/index.html';
  }

  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearAlert(alertContainer);

      const btn = document.getElementById('login-btn');
      btn.disabled = true;
      btn.innerHTML = '<span class="spinner"></span> Logging in…';

      try {
        await api.auth.login({
          email: document.getElementById('email').value.trim(),
          password: document.getElementById('password').value,
        });
        window.location.href = getNextUrl();
      } catch (err) {
        showAlert(alertContainer, err.message, 'error');
        btn.disabled = false;
        btn.textContent = 'Log in';
      }
    });
  }

  const registerForm = document.getElementById('register-form');
  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearAlert(alertContainer);

      const btn = document.getElementById('register-btn');
      btn.disabled = true;
      btn.innerHTML = '<span class="spinner"></span> Creating account…';

      try {
        await api.auth.register({
          name: document.getElementById('name').value.trim(),
          email: document.getElementById('email').value.trim(),
          password: document.getElementById('password').value,
        });
        window.location.href = getNextUrl();
      } catch (err) {
        const detail = err.errors && err.errors.length ? ` ${err.errors.map((x) => x.message).join(' ')}` : '';
        showAlert(alertContainer, err.message + detail, 'error');
        btn.disabled = false;
        btn.textContent = 'Sign up';
      }
    });
  }
})();
