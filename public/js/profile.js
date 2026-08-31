const token = sessionStorage.getItem('token');
if (!token) {
  window.location.href = 'login.html';
}

const profileName = document.getElementById('profile-name');
const profileEmail = document.getElementById('profile-email');
const profilePic = document.getElementById('profile-pic');
const followersCount = document.getElementById('followers-count');
const followingCount = document.getElementById('following-count');
const uploadForm = document.getElementById('upload-form');
const photoInput = document.getElementById('photo-input');
const changePhotoBtn = document.getElementById('change-photo-btn');
const logoutBtn = document.getElementById('logout-btn');

if (logoutBtn) {
  logoutBtn.addEventListener('click', (e) => {
    e.preventDefault();
    sessionStorage.removeItem('token');
    window.location.href = 'login.html';
  });
}

if (changePhotoBtn && uploadForm) {
  changePhotoBtn.addEventListener('click', () => {
    if (uploadForm.style.display === 'none' || uploadForm.style.display === '') {
      uploadForm.style.display = 'block';
    } else {
      uploadForm.style.display = 'none';
    }
  });
}

async function fetchProfile() {
  try {
    const res = await fetch('/api/users/me', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (!res.ok) {
      throw new Error('Failed to fetch profile');
    }

    const user = await res.json();
    
    if (profileName) profileName.innerText = user.username || 'User';
    if (profileEmail) profileEmail.innerText = user.email || '';
    if (followersCount) followersCount.innerText = user.followersCount || 0;
    if (followingCount) followingCount.innerText = user.followingCount || 0;
    
    if (profilePic && user.profilePic) {
      profilePic.src = user.profilePic;
    }
  } catch (err) {
    console.error('Error fetching profile:', err);
    if (profileName) profileName.innerText = 'Error loading profile';
  }
}

if (uploadForm) {
  uploadForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    if (!photoInput.files[0]) {
      alert('Please select an image file first');
      return;
    }

    const formData = new FormData();
    formData.append('profilePic', photoInput.files[0]);

    try {
      const res = await fetch('/api/users/upload-photo', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      const data = await res.json();

      if (res.ok) {
        if (profilePic) profilePic.src = data.profilePic;
        uploadForm.style.display = 'none';
        photoInput.value = '';
      } else {
        alert(data.message || 'Failed to upload photo');
      }
    } catch (err) {
      console.error('Error uploading photo:', err);
      alert('Error uploading profile picture');
    }
  });
}

fetchProfile();