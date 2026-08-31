const token = sessionStorage.getItem('token');
if (!token) window.location.href = 'login.html';

let activeRecipientId = null;

const searchInput = document.getElementById('search-input');
const userResults = document.getElementById('user-results');
const chatBox = document.getElementById('chat-box');
const chatHeader = document.getElementById('chat-header');
const messageForm = document.getElementById('message-form');
const messageInput = document.getElementById('message-input');

searchInput.addEventListener('input', async () => {
  const query = searchInput.value.trim();
  try {
    const res = await fetch(`/api/messages/search?q=${query}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const users = await res.json();
    renderUserResults(users);
  } catch (err) {
    console.error(err);
  }
});

function renderUserResults(users) {
  userResults.innerHTML = '';
  if (users.length === 0) {
    userResults.innerHTML = '<p style="font-size: 12px; color: #8892b0;">No users found</p>';
    return;
  }

  users.forEach(user => {
    const div = document.createElement('div');
    div.style.cssText = 'padding: 8px; border-bottom: 1px solid #233554; cursor: pointer; display: flex; align-items: center; gap: 10px;';
    div.innerHTML = `
      <img src="${user.profilePic || 'data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/2000/svg\' width=\'100\' height=\'100\' viewBox=\'0 0 24 24\' fill=\'%23ccc\'><path d=\'M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z\'/></svg>'}" style="width:30px; height:30px; border-radius:50%; object-fit:cover;">
      <span style="font-size: 14px; font-weight: bold;">${user.username}</span>
    `;
    div.onclick = () => selectUser(user);
    userResults.appendChild(div);
  });
}

async function selectUser(user) {
  activeRecipientId = user._id;
  chatHeader.innerText = `Chatting with ${user.username}`;
  loadMessages();
}

async function loadMessages() {
  if (!activeRecipientId) return;
  try {
    const res = await fetch(`/api/messages/${activeRecipientId}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const messages = await res.json();
    
    chatBox.innerHTML = '';
    messages.forEach(msg => {
      const isMe = msg.sender !== activeRecipientId;
      const msgDiv = document.createElement('div');
      msgDiv.style.cssText = `
        max-width: 70%;
        padding: 8px 12px;
        border-radius: 8px;
        font-size: 14px;
        align-self: ${isMe ? 'flex-end' : 'flex-start'};
        background-color: ${isMe ? '#1877f2' : '#233554'};
        color: #fff;
      `;
      msgDiv.innerText = msg.text;
      chatBox.appendChild(msgDiv);
    });
    chatBox.scrollTop = chatBox.scrollHeight;
  } catch (err) {
    console.error(err);
  }
}

messageForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!activeRecipientId) {
    alert('Select a user to chat with first');
    return;
  }

  const text = messageInput.value.trim();
  if (!text) return;

  try {
    const res = await fetch('/api/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ recipientId: activeRecipientId, text })
    });

    if (res.ok) {
      messageInput.value = '';
      loadMessages();
    }
  } catch (err) {
    console.error(err);
  }
});

searchInput.dispatchEvent(new Event('input'));