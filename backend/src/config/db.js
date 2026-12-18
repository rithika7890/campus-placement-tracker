import mongoose from 'mongoose';

/**
 * Connects to MongoDB Atlas. Throws a readable error if the URI is missing
 * or the cluster cannot be reached; server.js turns that into a clean exit.
 */
export default async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error(
      'MONGODB_URI is not set. Copy backend/.env.example to backend/.env and add your Atlas connection string.'
    );
  }

  mongoose.connection.on('disconnected', () => console.warn('MongoDB disconnected'));
  mongoose.connection.on('error', (err) => console.error('MongoDB error:', err.message));

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  } catch (err) {
    throw new Error(
      `Could not connect to MongoDB (${err.message}). Check your credentials, and that your IP is allowed in Atlas Network Access.`
    );
  }
  // Log only the database name, never the URI (it contains credentials).
  console.log(`MongoDB connected: ${mongoose.connection.name}`);
}
