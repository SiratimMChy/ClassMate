import { NextResponse } from "next/server";
import { collections, dbConnect, isMongoConfigured } from "@/lib/dbConnect";

export async function POST(request) {
  try {
    const body = await request.json();
    if (!isMongoConfigured()) {
      return NextResponse.json({ success: true, storedInDb: false });
    }

    const col = await dbConnect(collections.CLUB_REGISTRATIONS);
    const result = await col.insertOne({
      ...body,
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json({
      success: result.acknowledged,
      storedInDb: true,
      insertedId: result.insertedId?.toString(),
    });
  } catch (error) {
    console.error("Club registration route error:", error);
    return NextResponse.json(
      { success: false, error: error?.message || "Server error" },
      { status: 500 }
    );
  }
}
