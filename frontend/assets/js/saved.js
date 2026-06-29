requireAuth();

shell(`
  <div class="topbar">
    <div><p class="eyebrow">Library</p><h1>Saved posts</h1></div>
    <a class="pill" href="feed.html">Back to feed</a>
  </div>
  <section id="savedPosts" class="feed">${skeletonPosts()}</section>
`);

const savedPosts = document.getElementById('savedPosts');

const loadSaved = async () => {
  try {
    const posts = await api('/posts/saved/list');
    savedPosts.innerHTML = posts.map(postCard).join('') || '<div class="empty">No saved posts yet. Tap Save on posts you want to keep.</div>';
    handlePostActions(savedPosts, { onRefresh: loadSaved, removeUnsaved: true });
  } catch (error) {
    toast(error.message, 'error');
  }
};

loadSaved();
