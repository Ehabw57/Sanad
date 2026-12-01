import mongoose from "mongoose";
import { env } from "./env.js";

// export async function connectDb() {
//   mongoose.set("strictQuery", true);
//   await mongoose.connect(env.mongoUri);
//   console.log("server connected to db");
// }

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = {
    conn: null,
    promise: null,
  };
}

export async function connectDb() {
  if (cached.conn) return cached.conn;

  if (!cached.promise) {
    cached.promise = mongoose.connect(
      env.mongoUri,
      {
        serverSelectionTimeoutMS: 10000,
      }
    );
  }

  try {
    cached.conn = await cached.promise;
    console.log("MongoDB connected successfully");
    return cached.conn;
  } catch (error) {
    cached.promise = null;
    throw error;
  }
}
