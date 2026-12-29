"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { collections, dbConnect, isMongoConfigured } from "@/lib/dbConnect";

export const getAdminStats = async () => {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== "admin") {
    return { success: false, message: "Unauthorized" };
  }

  if (!isMongoConfigured()) {
    return {
      success: true,
      configured: false,
      stats: { pending: 0, approved: 0, resources: 0 },
    };
  }

  const [questionsCol, resourcesCol] = await Promise.all([
    dbConnect(collections.QUESTIONS),
    dbConnect(collections.RESOURCES),
  ]);

  const [pending, approved, resources] = await Promise.all([
    questionsCol.countDocuments({ approved: { $ne: true } }),
    questionsCol.countDocuments({ approved: true }),
    resourcesCol.countDocuments({}),
  ]);

  return {
    success: true,
    configured: true,
    stats: { pending, approved, resources },
  };
};

export const saveAnnouncement = async (payload) => {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== "admin") {
    return { success: false, message: "Unauthorized" };
  }

  if (!isMongoConfigured()) {
    return {
      success: false,
      configured: false,
      message: "MongoDB not configured yet.",
    };
  }

  const col = await dbConnect(collections.ANNOUNCEMENTS);
  const result = await col.insertOne({
    ...payload,
    author: session.user.email,
    createdAt: new Date().toISOString(),
  });

  return {
    success: result.acknowledged,
    configured: true,
    insertedId: result.insertedId?.toString(),
  };
};
