import 'dotenv/config';
import app from './app.js';
import { connectDB } from './config/db.js';
import Booking from './models/Booking.js';

const PORT = process.env.PORT || 5000;

async function start() {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not defined in .env');
  }
  await connectDB();
  // Make sure the unique double-booking index exists BEFORE we accept any traffic
  await Booking.init();
  app.listen(PORT, () => {
    console.log(`BookEasy API running on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err.message);
  process.exit(1);
});
