const user = JSON.parse(localStorage.getItem('user'));

if (user) {
  const usernameDisplay = document.getElementById('username-display');
  const userEmail = document.getElementById('user-email');

  if (usernameDisplay) usernameDisplay.innerText = `@${user.username}`;
  if (userEmail) userEmail.innerText = `Email: ${user.email}`;
} else {
  window.location.href = 'login.html';
}