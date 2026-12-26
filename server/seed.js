// Seeds the database with an admin, a demo user, sample movies, theaters and shows.
// Run: npm run seed   (WARNING: clears the IMovies collections first)
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Movie = require('./models/Movie');
const Theater = require('./models/Theater');
const Show = require('./models/Show');
const Booking = require('./models/Booking');
const Payment = require('./models/Payment');
const Review = require('./models/Review');

// Demo logins for local development only - change them before deploying
const ADMIN = { name: 'IMovies Admin', email: 'admin@imovies.test', password: 'Admin@123', role: 'admin', phone: '9000000001' };
const USER = { name: 'Ananya', email: 'ananya@imovies.test', password: 'Ananya@123', role: 'user', phone: '9000000002' };

const days = (n) => new Date(Date.now() + n * 86400000);

// Free Unsplash photos (unsplash.com/license), cropped by the image CDN to poster (2:3) and banner (wide) sizes
const img = (id) => ({
  poster: `https://images.unsplash.com/photo-${id}?w=500&h=750&fit=crop&q=75`,
  banner: `https://images.unsplash.com/photo-${id}?w=1600&h=640&fit=crop&q=75`,
});

const movies = [
  { ...img('1510673398445-94f476ef2cbc'), title: 'Garden of Lanterns', genre: ['Romance', 'Fantasy'], language: 'English', duration: 124, cast: ['Lily Chen', 'Arjun Malik'], director: 'H. Sato', releaseDate: days(-7), certificate: 'U', description: 'Every lantern released at the festival carries a wish - and one of them keeps landing at her door.' },
  { ...img('1555532686-d0fccaccadcf'), title: 'Velocity Run', genre: ['Action', 'Thriller'], language: 'Telugu', duration: 141, cast: ['Vikram Teja', 'Sneha Reddy'], director: 'A. Varma', releaseDate: days(-3), certificate: 'UA', description: 'A delivery driver is forced into one last midnight street race across Hyderabad to clear his brother\'s debt.' },
  { ...img('1556911220-e15b29be8c8f'), title: 'Little Chef Mira', genre: ['Family', 'Comedy'], language: 'English', duration: 104, cast: ['Mira Das', 'Rohan Pillai'], director: 'S. Fernandes', releaseDate: days(-9), certificate: 'U', description: 'A ten-year-old enters a national cooking show using her grandmother\'s secret recipe book.' },
  { ...img('1519955045385-7cdb8e07c76f'), title: 'Echoes in the Fort', genre: ['Horror', 'Mystery'], language: 'Marathi', duration: 117, cast: ['Siddharth Patil', 'Gauri Deshmukh'], director: 'V. Kulkarni', releaseDate: days(-2), certificate: 'A', description: 'A film crew shooting in an abandoned hill fort starts hearing voices that only appear on the recordings.' },
  { ...img('1619973226698-b77a5b5dd14b'), title: 'Starlit Stage', genre: ['Musical', 'Drama'], language: 'Hindi', duration: 136, cast: ['Aditi Rao', 'Kabir Sen'], director: 'M. Kapoor', releaseDate: days(-11), certificate: 'U', description: 'A small-town wedding singer gets one night to prove herself on the country\'s biggest stage.' },
  { ...img('1549300461-11c5b94e8855'), title: 'Wild Sundarbans', genre: ['Adventure', 'Drama'], language: 'Bengali', duration: 129, cast: ['Ritwik Basu', 'Paoli Ghosh'], director: 'S. Mukherjee', releaseDate: days(15), certificate: 'UA', description: 'A forest ranger and a young honey collector track a tiger that has wandered into the villages. (Upcoming release)' },
];

const theaters = [
  { name: 'Lotus Theatres', city: 'Jaipur', address: 'MI Road', screens: 3 },
  { name: 'Silverline Cinemas', city: 'Kolkata', address: 'Park Street', screens: 2 },
  { name: 'Moonlight Multiplex', city: 'Mumbai', address: 'Linking Road, Bandra', screens: 4 },
];

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  // --if-stale (used by the hosted demo on start-up): only reseed when no upcoming shows are left
  if (process.argv.includes('--if-stale') && (await Show.countDocuments({ startTime: { $gt: new Date() } })) > 0) {
    console.log('Seed skipped: upcoming shows already exist');
    return mongoose.disconnect();
  }
  await Promise.all([User, Movie, Theater, Show, Booking, Payment, Review].map((m) => m.deleteMany({})));

  await User.create(ADMIN);
  await User.create(USER);
  const ms = await Movie.insertMany(movies);
  const ts = await Theater.insertMany(theaters);

  // Three shows a day for the next 3 days, for every released movie, spread over theaters/screens
  const times = [[10, 30], [14, 45], [19, 0]];
  const shows = [];
  ms.filter((m) => m.releaseDate <= new Date()).forEach((m, i) => {
    const t = ts[i % ts.length];
    const screen = (Math.floor(i / ts.length) % t.screens) + 1;
    for (let d = 1; d <= 3; d++) {
      times.forEach(([h, min], k) => {
        const start = days(d);
        start.setHours(h, min, 0, 0);
        shows.push({ movie: m._id, theater: t._id, screen, startTime: start, price: 180 + k * 20, premiumPrice: 300, rows: 8, seatsPerRow: 12 });
      });
    }
  });
  await Show.insertMany(shows);

  console.log(`Seeded: 2 users, ${ms.length} movies, ${ts.length} theaters, ${shows.length} shows`);
  console.log(`Admin login: ${ADMIN.email} / ${ADMIN.password}`);
  console.log(`User login:  ${USER.email} / ${USER.password}`);
  await mongoose.disconnect();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
