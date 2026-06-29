requireAuth();

shell(`
  <section class="timepass-shell">
    <header class="timepass-head glass">
      <div>
        <p class="eyebrow">TimePass</p>
        <h1>Reels for a quick break</h1>
        <p>Scroll, watch, mute, and jump through free public sample videos.</p>
      </div>
      <button id="refreshReels" type="button">Refresh</button>
    </header>
    <section id="reelsFeed" class="reels-feed">${skeletonPosts()}</section>
  </section>
`);

const reelsFeed = document.getElementById('reelsFeed');

const reelCard = (reel) => `
  <article class="reel-card glass">
    <video src="${assetUrl(reel.videoUrl)}" poster="${assetUrl(reel.thumbnailUrl)}" playsinline loop preload="metadata"></video>
    <div class="reel-overlay">
      <div>
        <strong>${escapeHtml(reel.title)}</strong>
        <p>${escapeHtml(reel.creator)} ${reel.duration ? `- ${escapeHtml(reel.duration)}` : ''}</p>
        <small>${escapeHtml((reel.description || '').slice(0, 140))}</small>
      </div>
      <div class="reel-actions">
        <button type="button" data-play>Play</button>
        <button type="button" data-mute>Mute</button>
      </div>
    </div>
  </article>
`;

const loadReels = async () => {
  reelsFeed.innerHTML = skeletonPosts();
  try {
    const data = await api('/reels');
    reelsFeed.innerHTML = data.reels.map(reelCard).join('') || '<div class="empty">No reels available right now.</div>';
    setupReels();
  } catch (error) {
    toast(error.message, 'error');
  }
};

const setupReels = () => {
  const videos = [...document.querySelectorAll('.reel-card video')];
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const video = entry.target;
        if (entry.isIntersecting) {
          video.muted = true;
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      });
    },
    { threshold: 0.62 }
  );

  videos.forEach((video) => observer.observe(video));
};

reelsFeed.addEventListener('click', (event) => {
  const card = event.target.closest('.reel-card');
  const video = card?.querySelector('video');
  if (!video) return;

  if (event.target.closest('[data-play]')) {
    if (video.paused) {
      video.play().catch(() => {});
      event.target.textContent = 'Pause';
    } else {
      video.pause();
      event.target.textContent = 'Play';
    }
  }

  if (event.target.closest('[data-mute]')) {
    video.muted = !video.muted;
    event.target.textContent = video.muted ? 'Unmute' : 'Mute';
  }
});

document.getElementById('refreshReels').addEventListener('click', loadReels);

loadReels();
