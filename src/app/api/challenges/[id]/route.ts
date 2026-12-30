import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const isObjectId = /^[a-f\d]{24}$/i.test(id);
    const challenge = await prisma.challenge.findFirst({
      where: isObjectId ? { id } : { code: id.toUpperCase() },
      include: {
        domain: true,
        files: {
          orderBy: { createdAt: "desc" },
          select: {
            id: true,
            fileName: true,
            mimeType: true,
            category: true,
            sizeBytes: true,
            createdAt: true,
          },
        },
        clarifications: {
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!challenge) {
      return NextResponse.json(
        { error: "Challenge not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ challenge });
  } catch (error) {
    console.error("GET /api/challenges/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to load challenge" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();

    const updateData: Record<string, unknown> = {};
    const allowedFields = [
      "code",
      "title",
      "domainId",
      "authorName",
      "authorContact",
      "difficulty",
      "points",
      "status",
      "description",
      "flag",
      "decoyFlags",
      "flagFormat",
      "deploymentType",
      "dockerDetails",
      "solutionNotes",
      "commonPitfalls",
      "allowedHints",
      "infraHost",
      "infraPort",
      "containerName",
      "externalFileUrl",
      "tags",
    ];

    for (const key of allowedFields) {
      if (key in body) {
        if (key === "points") {
          updateData.points = Number(body.points) || 100;
        } else if (key === "infraPort") {
          updateData.infraPort =
            body.infraPort === null || body.infraPort === ""
              ? null
              : Number(body.infraPort);
        } else if (key === "code") {
          updateData.code = String(body.code).trim().toUpperCase();
        } else if (key === "decoyFlags") {
          updateData.decoyFlags = Array.isArray(body.decoyFlags)
            ? body.decoyFlags.map((f: unknown) => String(f).trim()).filter(Boolean)
            : [];
        } else if (key === "deploymentType") {
          updateData.deploymentType =
            body.deploymentType === "DOCKER" ? "DOCKER" : "STATIC";
        } else {
          updateData[key] = body[key];
        }
      }
    }

    const challenge = await prisma.challenge.update({
      where: { id },
      data: updateData,
      include: {
        domain: true,
        files: {
          select: {
            id: true,
            fileName: true,
            mimeType: true,
            category: true,
            sizeBytes: true,
            createdAt: true,
          },
        },
        clarifications: {
          orderBy: { createdAt: "desc" },
        },
      },
    });

    return NextResponse.json({ challenge });
  } catch (error) {
    console.error("PATCH /api/challenges/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to update challenge" },
      { status: 400 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    await prisma.challenge.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/challenges/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to delete challenge" },
      { status: 400 }
    );
  }
}
