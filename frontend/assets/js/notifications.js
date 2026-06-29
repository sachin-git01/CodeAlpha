requireAuth();

shell(`
  <div class="topbar"><div><p class="eyebrow">Notifications</p><h1>Your social pulse</h1></div></div>
  <section id="notifications" class="stack">${skeletonPosts()}</section>
`);

const textFor = (item) => {
  const sender = item.sender?.name || 'Someone';
  if (item.type === 'follow') return `${sender} followed you.`;
  if (item.type === 'like') return `${sender} liked your post.`;
  if (item.type === 'share') return `${sender} shared your post.`;
  if (item.type === 'message') return `${sender} sent you a message.`;
  return `${sender} commented on your post.`;
};

api('/notifications')
  .then((items) => {
    document.getElementById('notifications').innerHTML = items.map((item) => `
      <article class="notification glass ${item.isRead ? '' : 'unread'}">
        <img class="avatar-sm" src="${avatar(item.sender)}" alt="">
        <div>
          <strong>${textFor(item)}</strong>
          <p>${fmtDate(item.createdAt)}</p>
          ${item.post ? `<small>${escapeHtml(item.post.content || '')}</small>` : ''}
        </div>
      </article>
    `).join('') || '<div class="empty">No notifications yet.</div>';
  })
  .then(() => updateBadges?.())
  .catch((error) => toast(error.message, 'error'));
