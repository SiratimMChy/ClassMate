"use server";

import { getServerSession } from "next-auth";
import { ObjectId } from "mongodb";
import { authOptions } from "@/lib/authOptions";
import { collections, dbConnect, isMongoConfigured } from "@/lib/dbConnect";

const SEMESTER_ORDER = { Fall: 1, Summer: 2, Spring: 3 };

function serializeQuestion(doc) {
  return {
    id: doc._id.toString(),
    uid: doc.uid || null,
    email: doc.email || null,
    courseCode: doc.courseCode || "",
    courseTitle: doc.courseTitle || "",
    department: doc.department || "",
    semester: doc.semester || "",
    year: doc.year || "",
    fileName: doc.fileName || "",
    fileType: doc.fileType || "application/pdf",
    fileURL: doc.fileURL || "",
    timestamp: doc.timestamp || doc.createdAt || "",
    approved: Boolean(doc.approved),
    status: doc.status || (doc.approved ? "approved" : "pending"),
    approvedBy: doc.approvedBy || null,
    approvedAt: doc.approvedAt || null,
  };
}

export const getQuestions = async ({ approvedOnly = true } = {}) => {
  if (!isMongoConfigured()) {
    return {
      success: true,
      configured: false,
      data: [],
    };
  }

  const col = await dbConnect(collections.QUESTIONS);
  const query = approvedOnly ? { approved: true } : {};
  const docs = await col.find(query).toArray();

  const sorted = docs.map(serializeQuestion).sort((a, b) => {
    const yearDiff = Number(a.year || 0) - Number(b.year || 0);
    if (yearDiff !== 0) return yearDiff;
    return (SEMESTER_ORDER[a.semester] || 99) - (SEMESTER_ORDER[b.semester] || 99);
  });

  return {
    success: true,
    configured: true,
    data: sorted,
  };
};

export const getPendingQuestions = async () => {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== "admin") {
    return { success: false, message: "Unauthorized", data: [] };
  }
  if (!isMongoConfigured()) {
    return { success: true, configured: false, data: [] };
  }

  const col = await dbConnect(collections.QUESTIONS);
  const docs = await col.find({ approved: { $ne: true } }).sort({ timestamp: -1 }).toArray();
  return {
    success: true,
    configured: true,
    data: docs.map(serializeQuestion),
  };
};

export const submitQuestion = async (payload) => {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return { success: false, message: "Please log in to submit a question." };
  }
  if (!isMongoConfigured()) {
    return {
      success: false,
      message: "MongoDB is not connected yet. Set MONGODB_URI in .env to save questions.",
    };
  }

  const isAdmin = session.user.role === "admin";
  const doc = {
    uid: session.user.id || session.user.email,
    email: session.user.email,
    courseCode: (payload.courseCode || "").trim(),
    courseTitle: (payload.courseTitle || "").trim(),
    department: payload.department || "",
    semester: payload.semester || "",
    year: payload.year || "",
    fileName: payload.fileName || "",
    fileType: payload.fileType || "application/pdf",
    fileURL: payload.fileURL || "",
    timestamp: new Date().toISOString(),
    approved: isAdmin,
    status: isAdmin ? "approved" : "pending",
  };

  const col = await dbConnect(collections.QUESTIONS);
  const result = await col.insertOne(doc);

  return {
    success: result.acknowledged,
    insertedId: result.insertedId?.toString(),
    approved: isAdmin,
  };
};

export const approveQuestion = async (id) => {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== "admin") {
    return { success: false, message: "Admin access required." };
  }
  if (!isMongoConfigured()) {
    return { success: false, message: "MongoDB is not connected yet." };
  }

  const col = await dbConnect(collections.QUESTIONS);
  const result = await col.updateOne(
    { _id: new ObjectId(id) },
    {
      $set: {
        approved: true,
        status: "approved",
        approvedBy: session.user.email,
        approvedAt: new Date().toISOString(),
      },
    }
  );

  return { success: result.modifiedCount > 0 };
};

export const deleteQuestion = async (id) => {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== "admin") {
    return { success: false, message: "Admin access required." };
  }
  if (!isMongoConfigured()) {
    return { success: false, message: "MongoDB is not connected yet." };
  }

  const col = await dbConnect(collections.QUESTIONS);
  const result = await col.deleteOne({ _id: new ObjectId(id) });
  return { success: result.deletedCount > 0 };
};
