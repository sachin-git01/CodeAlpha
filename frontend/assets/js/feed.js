requireAuth();

let page = 1;
let loading = false;
let hasMore = true;

shell(`
  <section class="network-grid">
    <section class="feed-center">
      <div class="topbar social-topbar">
        <div>
          <p class="eyebrow">Home</p>
          <h1>News Feed</h1>
        </div>
        <a class="pill" href="explore.html">Find friends</a>
      </div>

      <section id="stories" class="stories-row">
        <button class="story-card create-story" id="createStoryBtn" type="button">
          <img src="${avatar(state.user || {})}" alt="">
          <strong>Create story</strong>
        </button>
      </section>

      <form id="postForm" class="composer glass">
        <div class="composer-head">
          <img class="avatar-sm" src="${avatar(state.user || {})}" alt="">
          <textarea name="content" maxlength="500" placeholder="What's on your mind, ${escapeHtml(state.user?.name?.split(' ')[0] || 'friend')}?" required></textarea>
        </div>
        <img id="imagePreview" class="upload-preview" alt="" hidden>
        <div class="composer-tools">
          <select name="visibility" aria-label="Post visibility">
            <option value="public">Public</option>
            <option value="followers">Followers</option>
          </select>
          <label class="file-picker">Photo<input id="postImage" type="file" name="image" accept="image/*"></label>
          <button id="postButton" type="submit">Post</button>
        </div>
      </form>

      <section id="feed" class="feed">${skeletonPosts()}</section>
      <button id="loadMore" class="load-more" type="button">Load more</button>
    </section>

    <aside class="right-rail">
      <section class="rail-panel glass">
        <div class="rail-profile">
          <img class="avatar-md" src="${avatar(state.user || {})}" alt="">
          <div>
            <strong>${escapeHtml(state.user?.name || 'Your profile')}</strong>
            <p>@${escapeHtml(state.user?.username || 'member')}</p>
          </div>
        </div>
        <a class="rail-link" href="profile.html">View timeline</a>
      </section>
      <section class="rail-panel glass">
        <h2>People you may know</h2>
        <div id="suggestions" class="rail-list"></div>
      </section>
      <section class="rail-panel glass">
        <h2>Contacts</h2>
        <div id="contacts" class="rail-list"></div>
      </section>
    </aside>
  </section>
`);

const feed = document.getElementById('feed');
const loadMore = document.getElementById('loadMore');
const postImageInput = document.getElementById('postImage');
const imagePreview = document.getElementById('imagePreview');

const renderStories = async () => {
  const stories = document.getElementById('stories');
  const createStory = stories.querySelector('#createStoryBtn');

  try {
    const items = await api('/stories');
    stories.innerHTML = '';
    stories.appendChild(createStory);

    if (!items.length) return;

    stories.insertAdjacentHTML(
      'beforeend',
      items.map((story) => `
        <article class="story-card" data-story="${story._id}">
          <img src="${assetUrl(story.image)}" alt="">
          <span>${escapeHtml(story.caption || story.author?.name || 'Story')}</span>
          ${String(story.author?._id) === String(state.user?._id) ? `<button type="button" data-delete-story="${story._id}">Remove</button>` : ''}
        </article>
      `).join('')
    );
  } catch (error) {
    toast(error.message, 'error');
  }
};

const renderPeoplePanels = async () => {
  try {
    const users = await api('/users');
    const others = users.filter((user) => String(user._id) !== String(state.user?._id));

    document.getElementById('suggestions').innerHTML = others.slice(0, 4).map((user) => `
      <article class="mini-person">
        <img class="avatar-xs" src="${avatar(user)}" alt="">
        <div>
          <a href="profile.html?id=${user._id}">${escapeHtml(user.name)}</a>
          <small>@${escapeHtml(user.username)}</small>
        </div>
        <button data-follow-person="${user._id}">Follow</button>
      </article>
    `).join('') || '<p class="muted">No suggestions yet.</p>';

    document.getElementById('contacts').innerHTML = others.slice(0, 8).map((user) => `
      <a class="contact-row" href="profile.html?id=${user._id}">
        <span class="online-dot"></span>
        <img class="avatar-xs" src="${avatar(user)}" alt="">
        <span>${escapeHtml(user.name)}</span>
      </a>
    `).join('') || '<p class="muted">No contacts yet.</p>';
  } catch (error) {
    toast(error.message, 'error');
  }
};

const loadPosts = async (reset = false) => {
  if (reset) {
    page = 1;
    hasMore = true;
    feed.innerHTML = skeletonPosts();
  }

  if (loading || !hasMore) return;
  loading = true;

  try {
    const data = await api(`/posts?page=${page}&limit=8`);
    feed.innerHTML = reset || page === 1 ? '' : feed.innerHTML;
    feed.insertAdjacentHTML('beforeend', data.posts.map(postCard).join('') || '<div class="empty">No posts yet. Be the first voice in the room.</div>');
    hasMore = data.hasMore;
    page += 1;
    loadMore.hidden = !hasMore;
  } catch (error) {
    toast(error.message, 'error');
  } finally {
    loading = false;
  }
};

document.getElementById('postForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = document.getElementById('postButton');
  button.disabled = true;
  button.textContent = 'Posting...';

  try {
    await api('/posts', { method: 'POST', body: new FormData(event.target) });
    event.target.reset();
    document.getElementById('imagePreview').hidden = true;
    document.getElementById('imagePreview').removeAttribute('src');
    toast('Post published.');
    await loadPosts(true);
  } catch (error) {
    toast(error.message, 'error');
  } finally {
    button.disabled = false;
    button.textContent = 'Post';
  }
});

bindImageEditor(postImageInput, {
  preview: imagePreview,
  title: 'Crop post image',
  aspectRatio: 4 / 5,
  outputWidth: 1200
});

const showStoryModal = () => {
  const modal = document.createElement('div');
  modal.className = 'modal-backdrop';
  modal.innerHTML = `
    <form class="modal story-form" id="storyForm">
      <h2>Create story</h2>
      <img id="storyPreview" class="upload-preview" alt="" hidden>
      <label>Story image<input id="storyImage" type="file" name="image" accept="image/*" required></label>
      <input name="caption" maxlength="120" placeholder="Add a short caption">
      <div class="row end">
        <button type="button" class="ghost" id="closeStoryModal">Cancel</button>
        <button id="storyButton" type="submit">Share story</button>
      </div>
    </form>
  `;

  document.body.appendChild(modal);
  document.getElementById('closeStoryModal').onclick = () => modal.remove();
  bindImageEditor(document.getElementById('storyImage'), {
    preview: document.getElementById('storyPreview'),
    title: 'Crop story image',
    aspectRatio: 9 / 16,
    outputWidth: 1080
  });

  document.getElementById('storyForm').onsubmit = async (event) => {
    event.preventDefault();
    const button = document.getElementById('storyButton');
    button.disabled = true;
    button.textContent = 'Sharing...';

    try {
      await api('/stories', { method: 'POST', body: new FormData(event.target) });
      modal.remove();
      toast('Story added.');
      await renderStories();
    } catch (error) {
      toast(error.message, 'error');
      button.disabled = false;
      button.textContent = 'Share story';
    }
  };
};

document.getElementById('createStoryBtn').addEventListener('click', showStoryModal);

document.getElementById('stories').addEventListener('click', async (event) => {
  const button = event.target.closest('[data-delete-story]');
  if (!button) return;

  try {
    await api(`/stories/${button.dataset.deleteStory}`, { method: 'DELETE' });
    toast('Story removed.');
    await renderStories();
  } catch (error) {
    toast(error.message, 'error');
  }
});

document.getElementById('suggestions')?.addEventListener('click', async (event) => {
  const button = event.target.closest('[data-follow-person]');
  if (!button) return;

  button.disabled = true;
  try {
    await api(`/users/follow/${button.dataset.followPerson}`, { method: 'PUT' });
    button.textContent = 'Following';
    toast('Follow status updated.');
  } catch (error) {
    toast(error.message, 'error');
    button.disabled = false;
  }
});

handlePostActions(feed, { onRefresh: () => loadPosts(true) });

loadMore.addEventListener('click', () => loadPosts());
window.addEventListener('scroll', () => {
  if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 500) loadPosts();
});

renderStories();
renderPeoplePanels();
loadPosts(true);
