import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const { language_id, source_code, stdin } = await request.json();

    if (!language_id || typeof source_code !== "string") {
      return NextResponse.json(
        { error: "language_id and source_code are required." },
        { status: 400 }
      );
    }

    const rapidApiKey = process.env.RAPIDAPI_KEY;
    const rapidApiHost = process.env.RAPIDAPI_HOST || "judge0-ce.p.rapidapi.com";

    if (!rapidApiKey) {
      return NextResponse.json(
        { error: "RAPIDAPI_KEY is not configured on the server." },
        { status: 500 }
      );
    }

    const response = await fetch(
      `https://${rapidApiHost}/submissions?base64_encoded=false&wait=true`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-RapidAPI-Key": rapidApiKey,
          "X-RapidAPI-Host": rapidApiHost,
        },
        body: JSON.stringify({
          language_id,
          source_code,
          stdin: stdin || "",
        }),
      }
    );

    const data = await response.json();
    if (!response.ok) {
      return NextResponse.json(
        { error: data?.message || `Compiler service error (${response.status}).` },
        { status: response.status }
      );
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error("Compiler route error:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to execute code." },
      { status: 500 }
    );
  }
}
