import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const MAX_FILE_SIZE_BYTES = 4 * 1024 * 1024; // 4 MB limit for Vercel free tier

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const formData = await req.formData();
    const file = formData.get("file");
    const category =
      (formData.get("category") as string | null) || "PARTICIPANT";

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        {
          error:
            "File exceeds 4 MB Vercel Free Tier limit. Use the External File URL field for larger artifacts.",
        },
        { status: 413 }
      );
    }

    const challenge = await prisma.challenge.findUnique({ where: { id } });
    if (!challenge) {
      return NextResponse.json(
        { error: "Challenge not found" },
        { status: 404 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const created = await prisma.challengeFile.create({
      data: {
        challengeId: id,
        fileName: file.name,
        mimeType: file.type || "application/octet-stream",
        category: category === "SOLUTION" ? "SOLUTION" : "PARTICIPANT",
        sizeBytes: file.size,
        data: buffer,
      },
      select: {
        id: true,
        fileName: true,
        mimeType: true,
        category: true,
        sizeBytes: true,
        createdAt: true,
      },
    });

    return NextResponse.json({ file: created }, { status: 201 });
  } catch (error) {
    console.error("POST /api/challenges/[id]/files error:", error);
    return NextResponse.json(
      { error: "Failed to upload file" },
      { status: 500 }
    );
  }
}
