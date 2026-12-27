import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ fileId: string }> }
) {
  try {
    const { fileId } = await context.params;
    if (!/^[a-f\d]{24}$/i.test(fileId)) {
      return NextResponse.json({ error: "File not found" }, { status: 404 });
    }
    const file = await prisma.challengeFile.findUnique({
      where: { id: fileId },
    });

    if (!file) {
      return NextResponse.json({ error: "File not found" }, { status: 404 });
    }

    return new NextResponse(Buffer.from(file.data), {
      headers: {
        "Content-Type": file.mimeType || "application/octet-stream",
        "Content-Disposition": `attachment; filename="${encodeURIComponent(file.fileName)}"`,
        "Content-Length": String(file.sizeBytes),
      },
    });
  } catch (error) {
    console.error("GET /api/files/[fileId] error:", error);
    return NextResponse.json(
      { error: "Failed to download file" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ fileId: string }> }
) {
  try {
    const { fileId } = await context.params;
    await prisma.challengeFile.delete({ where: { id: fileId } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/files/[fileId] error:", error);
    return NextResponse.json(
      { error: "Failed to delete file" },
      { status: 400 }
    );
  }
}
