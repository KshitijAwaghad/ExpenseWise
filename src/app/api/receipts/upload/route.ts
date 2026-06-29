import { NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const authUser = await getAuthUser();
    if (!authUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    // Check file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: "File size exceeds the 5MB limit" },
        { status: 400 }
      );
    }

    const fileType = file.type;
    if (
      fileType !== "image/jpeg" &&
      fileType !== "image/png" &&
      fileType !== "application/pdf"
    ) {
      return NextResponse.json(
        { error: "Invalid file type. Only JPG, PNG, and PDF are supported." },
        { status: 400 }
      );
    }

    // Convert file to Base64 data URL for direct storage in MongoDB Atlas
    const arrayBuffer = await file.arrayBuffer();
    const base64String = Buffer.from(arrayBuffer).toString("base64");
    const receiptUrl = `data:${file.type};base64,${base64String}`;

    return NextResponse.json({
      success: true,
      receiptUrl,
      fileName: file.name,
      fileSize: file.size,
    });
  } catch (error: any) {
    console.error("Receipt Upload Error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to upload receipt" },
      { status: 500 }
    );
  }
}
