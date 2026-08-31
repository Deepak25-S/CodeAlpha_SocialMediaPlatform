const token = sessionStorage.getItem('token');
if (!token) {
  window.location.href = 'login.html';
}

function getCurrentUserId() {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(window.atob(base64));
    return payload.id || payload.userId || payload._id;
  } catch (e) {
    return null;
  }
}

const currentUserId = getCurrentUserId();
const postForm = document.getElementById('post-form');
const postsContainer = document.getElementById('posts-container');
const logoutBtn = document.getElementById('logout-btn');

if (logoutBtn) {
  logoutBtn.addEventListener('click', (e) => {
    e.preventDefault();
    sessionStorage.removeItem('token');
    window.location.href = 'login.html';
  });
}

async function fetchPosts() {
  try {
    const res = await fetch('/api/posts', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    if (!res.ok) throw new Error('Failed to fetch posts');
    const posts = await res.json();
    renderPosts(posts);
  } catch (err) {
    console.error('Error loading posts:', err);
    postsContainer.innerHTML = '<p style="color: #8892b0; text-align: center;">Unable to load feed.</p>';
  }
}

function renderPosts(posts) {
  postsContainer.innerHTML = '';
  
  if (!posts || posts.length === 0) {
    postsContainer.innerHTML = '<p style="color: #8892b0; text-align: center; padding: 20px;">No posts yet. Be the first to share something!</p>';
    return;
  }

  posts.forEach(post => {
    const postDiv = document.createElement('div');
    postDiv.className = 'post-card';
    
    const avatarSrc = (post.user && post.user.profilePic) 
      ? post.user.profilePic 
      : "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 24 24' fill='%23ccc'><path d='M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z'/></svg>";

    const authorName = (post.user && post.user.username) ? post.user.username : 'Unknown User';
    const authorId = post.user ? post.user._id : null;
    const isSelf = authorId === currentUserId;
    
    const isFollowing = post.user && post.user.followers && post.user.followers.includes(currentUserId);
    const hasLiked = post.likes && post.likes.includes(currentUserId);
    const likeCount = post.likes ? post.likes.length : 0;

    let imageHTML = '';
    if (post.image) {
      imageHTML = `<img src="${post.image}" alt="Post image" style="width: 100%; max-height: 400px; object-fit: cover; border-radius: 6px; margin-top: 12px; border: 1px solid #233554;">`;
    }

    let followBtnHTML = '';
    if (!isSelf && authorId) {
      followBtnHTML = `
        <button onclick="toggleFollow('${authorId}')" style="margin-left: auto; background-color: ${isFollowing ? '#233554' : '#1877f2'}; font-size: 12px; padding: 4px 12px;">
          ${isFollowing ? 'Unfollow' : 'Follow'}
        </button>
      `;
    }

    let commentsHTML = '';
    if (post.comments && post.comments.length > 0) {
      commentsHTML = post.comments.map(c => `
        <div style="font-size: 13px; margin-top: 6px; background: #0a192f; padding: 6px 10px; border-radius: 4px; border: 1px solid #233554;">
          <strong style="color: #64ffda;">${c.user ? c.user.username : 'User'}:</strong> ${c.text}
        </div>
      `).join('');
    }

    postDiv.innerHTML = `
      <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 12px;">
        <img src="${avatarSrc}" style="width: 40px; height: 40px; border-radius: 50%; object-fit: cover; border: 1px solid #233554;">
        <div>
          <strong style="color: #e6f1ff; font-size: 15px;">${authorName}</strong>
          <div style="font-size: 11px; color: #8892b0;">${new Date(post.createdAt).toLocaleString()}</div>
        </div>
        ${followBtnHTML}
      </div>

      <p style="color: #e6f1ff; font-size: 14px; white-space: pre-line;">${post.caption || ''}</p>
      ${imageHTML}

      <div style="display: flex; align-items: center; gap: 15px; margin-top: 15px; padding-top: 10px; border-top: 1px solid #233554;">
        <button onclick="toggleLike('${post._id}')" style="background: transparent; color: ${hasLiked ? '#64ffda' : '#8892b0'}; border: 1px solid #233554; padding: 5px 12px; font-size: 13px; cursor: pointer;">
          ${hasLiked ? '❤️ Liked' : '🤍 Like'} (${likeCount})
        </button>
      </div>

      <div style="margin-top: 12px;">
        ${commentsHTML}
        <form onsubmit="submitComment(event, '${post._id}')" style="display: flex; gap: 8px; margin-top: 10px;">
          <input type="text" id="comment-input-${post._id}" placeholder="Write a comment..." required style="margin-bottom: 0; font-size: 12px; padding: 6px 10px;">
          <button type="submit" style="font-size: 12px; padding: 6px 12px; width: auto;">Reply</button>
        </form>
      </div>
    `;

    postsContainer.appendChild(postDiv);
  });
}

window.toggleLike = async (postId) => {
  try {
    const res = await fetch(`/api/posts/${postId}/like`, {
      method: 'PUT',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (res.ok) fetchPosts();
  } catch (err) {
    console.error(err);
  }
};

window.submitComment = async (e, postId) => {
  e.preventDefault();
  const input = document.getElementById(`comment-input-${postId}`);
  const text = input.value.trim();
  if (!text) return;

  try {
    const res = await fetch(`/api/posts/${postId}/comment`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ text })
    });
    if (res.ok) {
      input.value = '';
      fetchPosts();
    }
  } catch (err) {
    console.error(err);
  }
};

window.toggleFollow = async (userId) => {
  try {
    const res = await fetch(`/api/users/${userId}/follow`, {
      method: 'PUT',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (res.ok) fetchPosts();
  } catch (err) {
    console.error(err);
  }
};

postForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const textInput = document.getElementById('post-text');
  const imageInput = document.getElementById('post-image');
  
  const formData = new FormData();
  formData.append('caption', textInput.value);
  if (imageInput.files[0]) {
    formData.append('image', imageInput.files[0]);
  }

  try {
    const res = await fetch('/api/posts', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` },
      body: formData
    });

    if (res.ok) {
      textInput.value = '';
      imageInput.value = '';
      fetchPosts();
    } else {
      const data = await res.json();
      alert(data.message || 'Error submitting post');
    }
  } catch (err) {
    console.error('Error posting:', err);
    alert('Failed to send post');
  }
});

fetchPosts();