"use server";

import { getServerSession } from "next-auth";
import { ObjectId } from "mongodb";
import { authOptions } from "@/lib/authOptions";
import { collections, dbConnect, isMongoConfigured } from "@/lib/dbConnect";

function serializeResource(doc) {
  return {
    id: doc._id.toString(),
    title: doc.title || "",
    type: doc.type || "other",
    description: doc.description || null,
    link: doc.link || null,
    fileURL: doc.fileURL || null,
    fileName: doc.fileName || null,
    fileType: doc.fileType || null,
    approved: doc.approved !== false,
    createdBy: doc.createdBy || null,
    createdAt: doc.createdAt || null,
  };
}

export const getResources = async ({ approvedOnly = true } = {}) => {
  if (!isMongoConfigured()) {
    return { success: true, configured: false, data: [] };
  }

  const col = await dbConnect(collections.RESOURCES);
  const query = approvedOnly ? { approved: true } : {};
  const docs = await col.find(query).toArray();

  const sorted = docs
    .map(serializeResource)
    .sort((a, b) => a.title.toLowerCase().localeCompare(b.title.toLowerCase()));

  return { success: true, configured: true, data: sorted };
};

export const createResource = async (payload) => {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== "admin") {
    return { success: false, message: "Admin access required." };
  }
  if (!isMongoConfigured()) {
    return {
      success: false,
      message: "MongoDB is not connected yet. Set MONGODB_URI in .env to save resources.",
    };
  }

  const doc = {
    title: (payload.title || "").trim(),
    type: payload.type || "pdf",
    description: payload.description ? payload.description.trim() : null,
    link: payload.link ? payload.link.trim() : null,
    fileURL: payload.fileURL || null,
    fileName: payload.fileName || null,
    fileType: payload.fileType || null,
    approved: true,
    createdBy: session.user.email,
    createdAt: new Date().toISOString(),
  };

  const col = await dbConnect(collections.RESOURCES);
  const result = await col.insertOne(doc);
  return {
    success: result.acknowledged,
    insertedId: result.insertedId?.toString(),
  };
};

export const deleteResource = async (id) => {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== "admin") {
    return { success: false, message: "Admin access required." };
  }
  if (!isMongoConfigured()) {
    return { success: false, message: "MongoDB is not connected yet." };
  }

  const col = await dbConnect(collections.RESOURCES);
  const result = await col.deleteOne({ _id: new ObjectId(id) });
  return { success: result.deletedCount > 0 };
};
