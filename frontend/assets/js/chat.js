requireAuth();

let activeUser = null;

shell(`
  <div class="topbar">
    <div><p class="eyebrow">Messages</p><h1>Chat</h1></div>
    <a class="pill" href="explore.html">Find people</a>
  </div>
  <section class="chat-shell glass">
    <aside class="chat-users" id="chatUsers"></aside>
    <section class="chat-panel">
      <header id="chatHeader" class="chat-header">Select someone to start chatting.</header>
      <div id="messages" class="messages empty">No conversation selected.</div>
      <form id="messageForm" class="message-form" hidden>
        <input name="text" maxlength="1000" placeholder="Type a message..." autocomplete="off" required>
        <button type="submit">Send</button>
      </form>
    </section>
  </section>
`);

const chatUsers = document.getElementById('chatUsers');
const messages = document.getElementById('messages');
const messageForm = document.getElementById('messageForm');
const chatHeader = document.getElementById('chatHeader');

const renderUsers = async () => {
  const [users, unread] = await Promise.all([api('/messages/users'), api('/messages/unread-count')]);
  const unreadMap = new Map((unread.byUser || []).map((item) => [item.userId, item.count]));
  chatUsers.innerHTML = users.map((user) => `
    <button class="chat-user" data-user="${user._id}" type="button">
      <img class="avatar-sm" src="${avatar(user)}" alt="">
      <span><strong>${escapeHtml(user.name)}</strong><small>@${escapeHtml(user.username)}</small></span>
      ${unreadMap.get(String(user._id)) ? `<b class="chat-badge">${unreadMap.get(String(user._id))}</b>` : ''}
    </button>
  `).join('') || '<div class="empty">No users found.</div>';
};

const renderMessages = async (userId) => {
  const items = await api(`/messages/${userId}`);
  messages.classList.remove('empty');
  messages.innerHTML = items.map((item) => `
    <article class="message ${String(item.sender._id) === String(state.user._id) ? 'mine' : ''}">
      <p>${escapeHtml(item.text)}</p>
      <small>${timeAgo(item.createdAt)}</small>
    </article>
  `).join('') || '<div class="empty">Say hello. This chat is brand new.</div>';
  messages.scrollTop = messages.scrollHeight;
};

chatUsers.addEventListener('click', async (event) => {
  const button = event.target.closest('[data-user]');
  if (!button) return;
  activeUser = button.dataset.user;
  chatUsers.querySelectorAll('.active').forEach((item) => item.classList.remove('active'));
  button.classList.add('active');
  button.querySelector('.chat-badge')?.remove();
  chatHeader.innerHTML = button.innerHTML;
  messageForm.hidden = false;
  await renderMessages(activeUser);
  updateBadges();
});

messageForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!activeUser) return;
  const input = messageForm.querySelector('input');
  const text = input.value.trim();
  if (!text) return;
  await api(`/messages/${activeUser}`, { method: 'POST', body: JSON.stringify({ text }) });
  input.value = '';
  await renderMessages(activeUser);
  updateBadges();
});

renderUsers().catch((error) => toast(error.message, 'error'));
