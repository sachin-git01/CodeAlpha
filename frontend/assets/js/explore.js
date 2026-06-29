requireAuth();

shell(`
  <div class="topbar"><div><p class="eyebrow">Explore</p><h1>Find people and posts</h1></div></div>
  <form id="searchForm" class="searchbar glass">
    <input name="query" placeholder="Search users or post content..." autocomplete="off">
    <button>Search</button>
  </form>
  <div class="grid two">
    <section><h2>People</h2><div id="users" class="stack"></div></section>
    <section><h2>Posts</h2><div id="posts" class="feed"></div></section>
  </div>
`);

const runSearch = async (query = '') => {
  const [users, postData] = await Promise.all([
    api(`/users?search=${encodeURIComponent(query)}`),
    api(`/posts?search=${encodeURIComponent(query)}&limit=10`)
  ]);
  document.getElementById('users').innerHTML = users.map(userCard).join('') || '<div class="empty">No people found.</div>';
  const posts = document.getElementById('posts');
  posts.innerHTML = postData.posts.map(postCard).join('') || '<div class="empty">No posts found.</div>';
  handlePostActions(posts, { onRefresh: () => runSearch(document.querySelector('[name="query"]').value) });
};

document.getElementById('searchForm').addEventListener('submit', (event) => {
  event.preventDefault();
  runSearch(new FormData(event.target).get('query')).catch((error) => toast(error.message, 'error'));
});

runSearch().catch((error) => toast(error.message, 'error'));
