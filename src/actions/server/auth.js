"use server";

import bcrypt from "bcryptjs";
import { collections, dbConnect, isMongoConfigured } from "@/lib/dbConnect";

export const postUser = async (payload) => {
  const { email, password, name } = payload || {};

  if (!email || !password) {
    return { success: false, message: "Email and password are required." };
  }

  if (!isMongoConfigured()) {
    return {
      success: false,
      message:
        "MongoDB is not connected yet. Replace the placeholder MONGODB_URI in .env to enable student registration.",
    };
  }

  const normalizedEmail = email.trim().toLowerCase();
  const usersCollection = await dbConnect(collections.USERS);
  const existing = await usersCollection.findOne({ email: normalizedEmail });

  if (existing) {
    return {
      success: false,
      acknowledged: false,
      message: "An account with this email already exists.",
    };
  }

  const hashedPassword = await bcrypt.hash(password, 12);
  const newUser = {
    provider: "credentials",
    providers: ["credentials"],
    name: (name || normalizedEmail.split("@")[0]).trim(),
    email: normalizedEmail,
    password: hashedPassword,
    role: "student",
    createdAt: new Date().toISOString(),
  };

  const result = await usersCollection.insertOne(newUser);
  return {
    success: result.acknowledged,
    acknowledged: result.acknowledged,
    insertedId: result.insertedId?.toString(),
  };
};

export const loginUser = async (payload) => {
  const { email, password } = payload || {};
  if (!email || !password) return null;

  const normalizedEmail = email.trim().toLowerCase();
  const adminEmail = (process.env.ADMIN_EMAIL || "admin_classmate@gmail.com").toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || "Admin@1234";

  // Server-side admin credential verification (never exposed to browser bundle)
  if (normalizedEmail === adminEmail && password === adminPassword) {
    return {
      id: "local-admin",
      email: adminEmail,
      name: "ClassMate Admin",
      role: "admin",
    };
  }

  if (!isMongoConfigured()) {
    return null;
  }

  const usersCollection = await dbConnect(collections.USERS);
  const user = await usersCollection.findOne({ email: normalizedEmail });
  if (!user || !user.password) return null;

  const isMatched = await bcrypt.compare(password, user.password);
  if (!isMatched) return null;

  return {
    id: user._id.toString(),
    email: user.email,
    name: user.name || user.email.split("@")[0],
    role: user.role || "student",
    image: user.image || null,
  };
};

export const resetUserPassword = async ({ email, newPassword }) => {
  if (!email || !newPassword) {
    return { success: false, message: "Email and new password are required." };
  }
  if (newPassword.length < 6) {
    return { success: false, message: "Password must be at least 6 characters." };
  }
  if (!isMongoConfigured()) {
    return {
      success: false,
      message: "MongoDB is not connected yet. Set MONGODB_URI in .env first.",
    };
  }

  const normalizedEmail = email.trim().toLowerCase();
  const usersCollection = await dbConnect(collections.USERS);
  const existing = await usersCollection.findOne({ email: normalizedEmail });
  if (!existing) {
    return { success: false, message: "No account found with that email address." };
  }

  const hashedPassword = await bcrypt.hash(newPassword, 12);
  await usersCollection.updateOne(
    { _id: existing._id },
    { $set: { password: hashedPassword, updatedAt: new Date().toISOString() } }
  );

  return { success: true, message: "Password updated successfully." };
};
