const loginForm = document.getElementById('login-form');

if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
      });

      const data = await res.json();

      if (res.ok) {
        sessionStorage.setItem('token', data.token);
        window.location.href = 'index.html';
      } else {
        alert(data.message || 'Login failed');
      }
    } catch (err) {
      console.error('Error logging in:', err);
      alert('An error occurred during login');
    }
  });
}