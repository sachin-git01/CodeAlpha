requireAuth();

const params = new URLSearchParams(location.search);
const profileId = params.get('id') || state.user._id;
const isMe = String(profileId) === String(state.user._id);

shell(`<section id="profileRoot">${skeletonPosts()}</section>`);

const renderProfile = async () => {
  const data = await api(`/users/${profileId}`);
  const { user, stats, posts } = data;
  document.getElementById('profileRoot').innerHTML = `
    <section class="profile-hero glass">
      <img class="cover" src="${cover(user)}" alt="">
      <div class="profile-info">
        <img class="avatar-lg" src="${avatar(user)}" alt="">
        <div>
          <h1>${user.name}</h1>
          <p>@${user.username} - Joined ${fmtDate(user.createdAt)}</p>
          <p>${user.bio || 'No bio yet.'}</p>
        </div>
        ${isMe ? '<button id="editProfile">Edit profile</button>' : `<button id="followBtn">Follow / Unfollow</button>`}
      </div>
      <div class="stats">
        <span><strong>${stats.posts}</strong> Posts</span>
        <span><strong>${stats.followers}</strong> Followers</span>
        <span><strong>${stats.following}</strong> Following</span>
        <span><strong>${stats.totalLikes}</strong> Likes</span>
      </div>
    </section>
    <section class="profile-tabs glass">
      <button class="active" type="button">Posts</button>
      <button type="button">About</button>
      <button type="button">Friends</button>
      <button type="button">Photos</button>
    </section>
    <section class="profile-layout">
      <aside class="profile-about glass">
        <h2>Intro</h2>
        <p>${escapeHtml(user.bio || 'No bio yet.')}</p>
        <span>Email: ${escapeHtml(user.email || 'Hidden')}</span>
        <span>Joined: ${fmtDate(user.createdAt)}</span>
      </aside>
      <section class="feed">${posts.map(postCard).join('') || '<div class="empty">No posts to show yet.</div>'}</section>
    </section>
  `;
  handlePostActions(document.querySelector('#profileRoot .feed'), { onRefresh: renderProfile });

  document.getElementById('followBtn')?.addEventListener('click', async () => {
    await api(`/users/follow/${profileId}`, { method: 'PUT' });
    toast('Follow status updated.');
    renderProfile();
  });

  document.getElementById('editProfile')?.addEventListener('click', showEditProfile);
};

const showEditProfile = () => {
  const modal = document.createElement('div');
  modal.className = 'modal-backdrop';
  modal.innerHTML = `
    <form class="modal" id="profileForm">
      <h2>Edit profile</h2>
      <input name="name" value="${state.user.name || ''}" required>
      <input name="username" value="${state.user.username || ''}" required>
      <input name="email" value="${state.user.email || ''}" required>
      <textarea name="bio" maxlength="180" placeholder="Bio">${state.user.bio || ''}</textarea>
      <img id="profileImagePreview" class="upload-preview compact-preview" alt="" hidden>
      <label>Profile image<input id="profileImageInput" type="file" name="profileImage" accept="image/*"></label>
      <img id="coverImagePreview" class="upload-preview" alt="" hidden>
      <label>Cover image<input id="coverImageInput" type="file" name="coverImage" accept="image/*"></label>
      <div class="row end"><button type="button" id="closeModal">Cancel</button><button>Save</button></div>
    </form>
  `;
  document.body.appendChild(modal);
  document.getElementById('closeModal').onclick = () => modal.remove();
  bindImageEditor(document.getElementById('profileImageInput'), {
    preview: document.getElementById('profileImagePreview'),
    title: 'Crop profile image',
    aspectRatio: 1,
    outputWidth: 800
  });
  bindImageEditor(document.getElementById('coverImageInput'), {
    preview: document.getElementById('coverImagePreview'),
    title: 'Crop cover image',
    aspectRatio: 16 / 5,
    outputWidth: 1600
  });
  document.getElementById('profileForm').onsubmit = async (event) => {
    event.preventDefault();
    const updated = await api('/users/profile', { method: 'PUT', body: new FormData(event.target) });
    state.user = { ...state.user, ...updated };
    localStorage.setItem('cs_user', JSON.stringify(state.user));
    modal.remove();
    toast('Profile updated.');
    renderProfile();
  };
};

renderProfile().catch((error) => toast(error.message, 'error'));
