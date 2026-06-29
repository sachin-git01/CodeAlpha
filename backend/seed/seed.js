const mongoose = require('mongoose');
const dotenv = require('dotenv');
const sample = require('./sample-data.json');
const User = require('../models/User');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const Notification = require('../models/Notification');
const Story = require('../models/Story');
const Message = require('../models/Message');

dotenv.config();

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Promise.all([
    User.deleteMany({}),
    Post.deleteMany({}),
    Comment.deleteMany({}),
    Notification.deleteMany({}),
    Story.deleteMany({}),
    Message.deleteMany({})
  ]);

  const users = await User.create(sample.users);
  const byUsername = new Map(users.map((user) => [user.username, user]));

  const posts = await Post.create(
    sample.posts.map((post) => ({
      author: byUsername.get(post.username)._id,
      content: post.content,
      likes: users.filter((user) => user.username !== post.username).map((user) => user._id)
    }))
  );

  await Comment.create([
    { post: posts[0]._id, author: byUsername.get('maya')._id, text: 'This looks portfolio-ready.' },
    { post: posts[1]._id, author: byUsername.get('neel')._id, text: 'Clean auth flow!' }
  ]);

  users[0].following.addToSet(users[1]._id, users[2]._id);
  users[1].followers.addToSet(users[0]._id);
  users[2].followers.addToSet(users[0]._id);
  await Promise.all(users.map((user) => user.save()));

  await Notification.create([
    { sender: users[0]._id, receiver: users[1]._id, type: 'follow' },
    { sender: users[1]._id, receiver: users[0]._id, type: 'comment', post: posts[0]._id }
  ]);

  console.log('Seed data inserted. Login with aarav@example.com / password123');
  await mongoose.disconnect();
};

seed().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect();
  process.exit(1);
});
