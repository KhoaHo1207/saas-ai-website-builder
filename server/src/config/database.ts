import mongoose from "mongoose";
import { env } from "@/config/env.js";

export async function connectDB(): Promise<void> {
  const conn = await mongoose.connect(env.MONGODB_URI);
  console.log(`MongoDB connected: ${conn.connection.host}`);
}

export async function disconnectDB(): Promise<void> {
  await mongoose.disconnect();
}
