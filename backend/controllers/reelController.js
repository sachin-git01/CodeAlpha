const asyncHandler = require('../utils/asyncHandler');

const SOURCE_URL =
  'https://gist.githubusercontent.com/poudyalanil/ca84582cbeb4fc123a13290a586da925/raw/14a27bd0bcd0cd323b35ad79cf3b493dddf6216b/videos.json';

const fallbackReels = [
  {
    id: 'fallback-1',
    title: 'Big Buck Bunny',
    creator: 'Open Movie',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    thumbnailUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a7/Big_Buck_Bunny_thumbnail_vlc.png/1200px-Big_Buck_Bunny_thumbnail_vlc.png',
    description: 'A playful open movie sample for quick scrolling.',
    duration: '8:18',
    views: '24M'
  },
  {
    id: 'fallback-2',
    title: 'Sintel',
    creator: 'Blender Foundation',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
    thumbnailUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/Sintel.jpg',
    description: 'A cinematic sample reel with fantasy visuals.',
    duration: '14:48',
    views: '12M'
  },
  {
    id: 'fallback-3',
    title: 'Tears of Steel',
    creator: 'Blender Foundation',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
    thumbnailUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/TearsOfSteel.jpg',
    description: 'Sci-fi short sample for the TimePass reel feed.',
    duration: '12:14',
    views: '8M'
  }
];

const normalizeReel = (item) => ({
  id: String(item.id),
  title: item.title,
  creator: item.author || item.creator || 'Open video',
  videoUrl: String(item.videoUrl || '').replace(/^http:/, 'https:'),
  thumbnailUrl: item.thumbnailUrl,
  description: item.description || '',
  duration: item.duration || '',
  views: item.views || ''
});

exports.getReels = asyncHandler(async (req, res) => {
  try {
    const response = await fetch(SOURCE_URL, {
      headers: { 'User-Agent': 'ConnectSphere/1.0' }
    });

    if (!response.ok) throw new Error(`Source returned ${response.status}`);

    const data = await response.json();
    const reels = data.map(normalizeReel).filter((item) => item.videoUrl);
    res.json({ source: 'public-gist', reels: reels.length ? reels : fallbackReels });
  } catch (error) {
    res.json({ source: 'fallback', reels: fallbackReels });
  }
});
