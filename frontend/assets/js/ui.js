const nav = () => {
  const current = location.pathname.split('/').pop() || 'index.html';
  const items = [
    ['feed.html', 'Home', 'News Feed'],
    ['explore.html', 'Explore', 'Find people'],
    ['timepass.html', 'TimePass', 'Watch reels'],
    ['saved.html', 'Saved', 'Saved posts'],
    ['chat.html', 'Chat', 'Messages', 'chat'],
    ['notifications.html', 'Alerts', 'Notifications', 'alerts'],
    ['profile.html', 'Profile', 'Your timeline']
  ];

  return `
    <aside class="sidebar glass">
      <a class="brand" href="feed.html"><span>CS</span>ConnectSphere</a>
      <div class="viewer-card">
        <img class="avatar-sm" src="${avatar(state.user || {})}" alt="">
        <div>
          <strong>${escapeHtml(state.user?.name || 'ConnectSphere')}</strong>
          <small>@${escapeHtml(state.user?.username || 'member')}</small>
        </div>
      </div>
      <nav>
        ${items.map(([href, label, hint, badge]) => `
          <a class="${current === href ? 'active' : ''}" href="${href}">
            <span class="nav-label">${label}${badge ? `<b class="nav-badge" id="badge-${badge}" hidden>0</b>` : ''}</span>
            <small>${hint}</small>
          </a>
        `).join('')}
      </nav>
      <button class="ghost" id="themeToggle" type="button">Toggle theme</button>
      <button class="danger" id="logoutBtn" type="button">Logout</button>
    </aside>
  `;
};

const shell = (content) => {
  document.body.innerHTML = `<main class="app-shell">${nav()}<section class="content">${content}</section></main>`;
  document.getElementById('logoutBtn')?.addEventListener('click', clearSession);
  document.getElementById('themeToggle')?.addEventListener('click', () => {
    setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
  });
  updateBadges();
  clearInterval(window.csBadgeTimer);
  window.csBadgeTimer = setInterval(updateBadges, 25000);
};

const setBadge = (id, count) => {
  const badge = document.getElementById(`badge-${id}`);
  if (!badge) return;
  badge.hidden = !count;
  badge.textContent = count > 99 ? '99+' : String(count);
};

const updateBadges = async () => {
  if (!state.token) return;
  try {
    const [alerts, messages] = await Promise.all([
      api('/notifications/unread-count'),
      api('/messages/unread-count')
    ]);
    setBadge('alerts', alerts.count || 0);
    setBadge('chat', messages.total || 0);
  } catch (error) {
    // Badge refresh should never interrupt the main page.
  }
};

const skeletonPosts = () => Array.from({ length: 3 }).map(() => `
  <article class="post-card skeleton-card">
    <div class="row"><span class="skel avatar-sm"></span><span class="skel line"></span></div>
    <span class="skel line wide"></span><span class="skel media"></span>
  </article>
`).join('');

const postCard = (post) => {
  const liked = post.likes?.some((id) => String(id) === String(state.user?._id));
  const shared = post.shares?.some((id) => String(id) === String(state.user?._id));
  const saved = post.savedBy?.some((id) => String(id) === String(state.user?._id));
  const owner = String(post.author?._id) === String(state.user?._id);
  const likeCount = post.likes?.length || 0;
  const shareCount = post.shares?.length || 0;
  const saveCount = post.savedBy?.length || 0;
  return `
    <article class="post-card" data-post="${post._id}">
      <header class="post-head">
        <img class="avatar-sm" src="${avatar(post.author)}" alt="">
        <div class="post-meta">
          <a class="strong" href="profile.html?id=${post.author?._id}">${post.author?.name || 'Unknown'}</a>
          <p>@${post.author?.username || 'user'} - ${timeAgo(post.createdAt)} - ${post.visibility || 'public'}</p>
        </div>
        ${owner ? '<span class="owner-badge">You</span>' : ''}
      </header>
      <p class="post-text">${escapeHtml(post.content)}</p>
      ${post.image ? `<img class="post-image" src="${assetUrl(post.image)}" alt="Post image">` : ''}
      <div class="post-insights">
        <span>${likeCount} reactions</span>
        <span>${post.commentCount || 0} comments</span>
        <span>${shareCount} shares</span>
        <span>${saveCount} saves</span>
      </div>
      <footer class="post-actions">
        <button data-like="${post._id}" class="${liked ? 'liked' : ''}">${liked ? 'Liked' : 'Like'}</button>
        <button data-comments="${post._id}">Comment</button>
        <button data-share="${post._id}" class="${shared ? 'shared' : ''}">${shared ? 'Shared' : 'Share'}</button>
        <button data-save="${post._id}" class="${saved ? 'saved' : ''}">${saved ? 'Saved' : 'Save'}</button>
        ${owner ? `<button data-edit="${post._id}">Edit</button><button class="danger-text" data-delete="${post._id}">Delete</button>` : ''}
      </footer>
      <div class="comments" id="comments-${post._id}" hidden></div>
    </article>
  `;
};

const updateCommentCount = (postId, count) => {
  document.querySelectorAll(`[data-post="${postId}"]`).forEach((card) => {
    const insight = card.querySelector('.post-insights span:nth-child(2)');
    if (insight) insight.textContent = `${count} comments`;
  });
};

const updateInsight = (postId, index, text) => {
  document.querySelectorAll(`[data-post="${postId}"]`).forEach((card) => {
    const insight = card.querySelector(`.post-insights span:nth-child(${index})`);
    if (insight) insight.textContent = text;
  });
};

const syncActionButtons = (postId, action, active, label) => {
  document.querySelectorAll(`[data-${action}="${postId}"]`).forEach((button) => {
    button.classList.toggle(action === 'share' ? 'shared' : action === 'save' ? 'saved' : 'liked', active);
    button.textContent = label;
  });
};

const copyPostLink = async (postId) => {
  const url = `${API_ORIGIN}/feed.html?post=${postId}`;
  try {
    await navigator.clipboard?.writeText(url);
    return true;
  } catch (error) {
    return false;
  }
};

const openShareDialog = (postId, isShared) =>
  new Promise((resolve) => {
    const modal = document.createElement('div');
    modal.className = 'modal-backdrop share-backdrop';
    modal.innerHTML = `
      <section class="modal share-modal">
        <h2>Share post</h2>
        <p class="muted">Choose what you want to do with this post.</p>
        <div class="share-options">
          <button type="button" data-share-action="timeline">${isShared ? 'Remove from timeline' : 'Share to timeline'}</button>
          <button type="button" data-share-action="copy">Copy link</button>
          <button type="button" data-share-action="native">Open device share</button>
        </div>
        <div class="row end"><button type="button" class="ghost" data-share-action="cancel">Cancel</button></div>
      </section>
    `;
    document.body.appendChild(modal);
    modal.addEventListener('click', (event) => {
      const button = event.target.closest('[data-share-action]');
      if (!button) return;
      const action = button.dataset.shareAction;
      modal.remove();
      resolve(action === 'cancel' ? null : action);
    });
  });

const renderComments = async (postId) => {
  const panel = document.getElementById(`comments-${postId}`);
  if (!panel) return;

  panel.hidden = false;
  panel.innerHTML = '<div class="comment-loading">Loading comments...</div>';

  const comments = await api(`/comments/${postId}`);
  updateCommentCount(postId, comments.length);

  panel.innerHTML = `
    <form class="comment-form" data-comment-form="${postId}">
      <input name="text" maxlength="240" placeholder="Add a comment..." required>
      <button type="submit">Send</button>
    </form>
    <div class="comment-list">
      ${comments.map((comment) => `
        <div class="comment">
          <img class="avatar-xs" src="${avatar(comment.author)}" alt="">
          <p><strong>${escapeHtml(comment.author.name)}</strong> ${escapeHtml(comment.text)}</p>
          ${String(comment.author._id) === String(state.user._id) ? `<button data-delete-comment="${comment._id}" data-post-id="${postId}">Delete</button>` : ''}
        </div>
      `).join('') || '<p class="muted">No comments yet.</p>'}
    </div>
  `;
};

const handlePostActions = (container, options = {}) => {
  if (!container || container.dataset.postActionsBound) return;
  container.dataset.postActionsBound = 'true';

  container.addEventListener('click', async (event) => {
    const button = event.target.closest('button');
    if (!button || !container.contains(button)) return;

    const likeId = button.dataset.like;
    const commentsId = button.dataset.comments;
    const editId = button.dataset.edit;
    const deleteId = button.dataset.delete;
    const commentId = button.dataset.deleteComment;
    const shareId = button.dataset.share;
    const saveId = button.dataset.save;

    if (!likeId && !commentsId && !editId && !deleteId && !commentId && !shareId && !saveId) return;

    event.preventDefault();
    button.disabled = true;

    try {
      if (likeId) {
        const result = await api(`/posts/like/${likeId}`, { method: 'PUT' });
        syncActionButtons(likeId, 'like', result.liked, result.liked ? 'Liked' : 'Like');
        updateInsight(likeId, 1, `${result.likes} reactions`);
      }

      if (commentsId) {
        const panel = document.getElementById(`comments-${commentsId}`);
        if (panel && !panel.hidden) {
          panel.hidden = true;
        } else {
          await renderComments(commentsId);
        }
      }

      if (editId) {
        const card = button.closest('.post-card');
        const currentText = card?.querySelector('.post-text')?.textContent.trim() || '';
        const text = prompt('Update your post', currentText);
        if (text?.trim()) {
          const updated = await api(`/posts/${editId}`, { method: 'PUT', body: JSON.stringify({ content: text.trim() }) });
          if (card) card.querySelector('.post-text').textContent = updated.content;
          toast('Post updated.');
        }
      }

      if (deleteId && confirm('Delete this post?')) {
        await api(`/posts/${deleteId}`, { method: 'DELETE' });
        button.closest('.post-card')?.remove();
        toast('Post deleted.');
        if (options.onRefresh) await options.onRefresh();
      }

      if (shareId) {
        const isShared = button.classList.contains('shared');
        const action = await openShareDialog(shareId, isShared);
        if (action === 'copy') {
          const copied = await copyPostLink(shareId);
          toast(copied ? 'Post link copied.' : 'Could not copy link.');
        }
        if (action === 'native') {
          const url = `${API_ORIGIN}/feed.html?post=${shareId}`;
          if (navigator.share) {
            await navigator.share({ title: 'ConnectSphere post', url });
          } else {
            const copied = await copyPostLink(shareId);
            toast(copied ? 'Post link copied.' : 'Sharing is not supported here.');
          }
        }
        if (action === 'timeline') {
          const result = await api(`/posts/share/${shareId}`, { method: 'PUT' });
          syncActionButtons(shareId, 'share', result.shared, result.shared ? 'Shared' : 'Share');
          updateInsight(shareId, 3, `${result.shares} shares`);
          toast(result.shared ? 'Post shared to your timeline.' : 'Share removed.');
        }
      }

      if (saveId) {
        const result = await api(`/posts/save/${saveId}`, { method: 'PUT' });
        syncActionButtons(saveId, 'save', result.saved, result.saved ? 'Saved' : 'Save');
        updateInsight(saveId, 4, `${result.saves} saves`);
        toast(result.saved ? 'Post saved.' : 'Post removed from saved.');
        if (!result.saved && options.removeUnsaved) button.closest('.post-card')?.remove();
      }

      if (commentId) {
        await api(`/comments/${commentId}`, { method: 'DELETE' });
        await renderComments(button.dataset.postId);
        toast('Comment deleted.');
      }
    } catch (error) {
      toast(error.message, 'error');
    } finally {
      if (button.isConnected) button.disabled = false;
    }
  });

  container.addEventListener('submit', async (event) => {
    const form = event.target.closest('[data-comment-form]');
    if (!form || !container.contains(form)) return;

    event.preventDefault();
    const postId = form.dataset.commentForm;
    const submit = form.querySelector('button[type="submit"]');
    const text = new FormData(form).get('text')?.trim();
    if (!text) return;

    submit.disabled = true;

    try {
      await api(`/comments/${postId}`, { method: 'POST', body: JSON.stringify({ text }) });
      form.reset();
      await renderComments(postId);
      toast('Comment added.');
    } catch (error) {
      toast(error.message, 'error');
    } finally {
      if (submit.isConnected) submit.disabled = false;
    }
  });
};

const userCard = (user) => `
  <article class="user-card">
    <img class="avatar-md" src="${avatar(user)}" alt="">
    <div>
      <a class="strong" href="profile.html?id=${user._id}">${user.name}</a>
      <p>@${user.username}</p>
      <small>${user.bio || 'Building their circle on ConnectSphere.'}</small>
    </div>
  </article>
`;

const escapeHtml = (value = '') =>
  value.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[char]));
