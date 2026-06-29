const bindAuthForms = () => {
  const login = document.getElementById('loginForm');
  const register = document.getElementById('registerForm');

  login?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(login));
    try {
      const user = await api('/auth/login', { method: 'POST', body: JSON.stringify(body) });
      saveSession(user);
      window.location.href = 'feed.html';
    } catch (error) {
      toast(error.message, 'error');
    }
  });

  register?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(register));
    try {
      const user = await api('/auth/register', { method: 'POST', body: JSON.stringify(body) });
      saveSession(user);
      window.location.href = 'feed.html';
    } catch (error) {
      toast(error.message, 'error');
    }
  });
};

bindAuthForms();
