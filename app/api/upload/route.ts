import { NextResponse } from "next/server";
import cloudinary from "@/lib/cloudinary-config";
export const runtime = "nodejs"; // Cloudinary SDK needs Node, not the edge runtime

const MAX_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
const ALLOWED_FOLDERS = ["ties", "blazers"];

export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const file = form.get("file");
    const requestedFolder = String(form.get("folder") || "ties");
    const folder = ALLOWED_FOLDERS.includes(requestedFolder)
      ? requestedFolder
      : "ties";

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        { error: "Only image files are allowed" },
        { status: 400 },
      );
    }

    if (file.size > MAX_SIZE_BYTES) {
      return NextResponse.json(
        { error: "Image is too large (max 10 MB)" },
        { status: 400 },
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    const result = await new Promise<{ secure_url: string }>(
      (resolve, reject) => {
        cloudinary.uploader
          .upload_stream(
            { folder, resource_type: "image" },
            (error, res) => {
              if (error || !res) return reject(error ?? new Error("Upload failed"));
              resolve(res as { secure_url: string });
            },
          )
          .end(buffer);
      },
    );

    return NextResponse.json({ url: result.secure_url });
  } catch (error) {
    console.error("Cloudinary upload error:", error);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}