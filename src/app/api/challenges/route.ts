import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ensureDomainsSeeded } from "@/lib/seed-domains";
import { generateNextChallengeCode } from "@/lib/challenge-code";

export async function GET(req: NextRequest) {
  try {
    await ensureDomainsSeeded();
    const { searchParams } = new URL(req.url);
    const domainSlug = searchParams.get("domain");
    const status = searchParams.get("status");
    const difficulty = searchParams.get("difficulty");
    const q = searchParams.get("q")?.trim();
    const limitParam = searchParams.get("limit");
    const limit = limitParam ? Math.min(parseInt(limitParam, 10) || 100, 1000) : 200;

    const where: Record<string, unknown> = {};

    if (domainSlug && domainSlug !== "all") {
      where.domain = { slug: domainSlug };
    }
    if (status && status !== "ALL") {
      where.status = status;
    }
    if (difficulty && difficulty !== "ALL") {
      where.difficulty = difficulty;
    }
    if (q) {
      const portNum = /^\d+$/.test(q) ? parseInt(q, 10) : null;
      where.OR = [
        { code: { contains: q, mode: "insensitive" } },
        { title: { contains: q, mode: "insensitive" } },
        { authorName: { contains: q, mode: "insensitive" } },
        { tags: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
        { infraHost: { contains: q, mode: "insensitive" } },
        { containerName: { contains: q, mode: "insensitive" } },
        ...(portNum !== null ? [{ infraPort: portNum }] : []),
      ];
    }

    const challenges = await prisma.challenge.findMany({
      where,
      take: limit,
      orderBy: [{ code: "asc" }],
      select: {
        id: true,
        code: true,
        title: true,
        domainId: true,
        domain: {
          select: { id: true, name: true, slug: true, codePrefix: true, color: true },
        },
        authorName: true,
        authorContact: true,
        difficulty: true,
        points: true,
        status: true,
        infraHost: true,
        infraPort: true,
        containerName: true,
        tags: true,
        updatedAt: true,
        _count: {
          select: { files: true, clarifications: true },
        },
      },
    });

    return NextResponse.json({ challenges });
  } catch (error) {
    console.error("GET /api/challenges error:", error);
    return NextResponse.json(
      { error: "Failed to fetch challenges" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    await ensureDomainsSeeded();
    const body = await req.json();

    const {
      code,
      title,
      domainId,
      authorName = "Tech Team",
      authorContact = "",
      difficulty = "MEDIUM",
      points = 100,
      status = "DRAFT",
      description = "",
      flag,
      decoyFlags = [],
      flagFormat = "xploitx{...}",
      deploymentType = "STATIC",
      dockerDetails = "",
      solutionNotes = "",
      commonPitfalls = "",
      allowedHints = "",
      infraHost = "",
      infraPort = null,
      containerName = "",
      externalFileUrl = "",
      tags = "",
    } = body;

    if (!title || !domainId || !flag) {
      return NextResponse.json(
        { error: "Challenge Name, Domain, and Real Flag are required" },
        { status: 400 }
      );
    }

    const domain = await prisma.domain.findUnique({ where: { id: domainId } });
    if (!domain) {
      return NextResponse.json({ error: "Invalid domainId" }, { status: 400 });
    }

    const finalCode =
      code && String(code).trim().length > 0
        ? String(code).trim().toUpperCase()
        : await generateNextChallengeCode(domain.id, domain.codePrefix);

    const parsedPort =
      infraPort !== null && infraPort !== undefined && infraPort !== ""
        ? Number(infraPort)
        : null;

    const cleanDecoys = Array.isArray(decoyFlags)
      ? decoyFlags.map((f) => String(f).trim()).filter(Boolean)
      : [];

    const challenge = await prisma.challenge.create({
      data: {
        code: finalCode,
        title: String(title).trim(),
        domainId: domain.id,
        authorName: String(authorName || "Tech Team").trim(),
        authorContact: String(authorContact).trim(),
        difficulty,
        points: Number(points) || 100,
        status,
        description,
        flag: String(flag).trim(),
        decoyFlags: cleanDecoys,
        flagFormat: String(flagFormat || "xploitx{...}").trim(),
        deploymentType: deploymentType === "DOCKER" ? "DOCKER" : "STATIC",
        dockerDetails: String(dockerDetails || "").trim(),
        solutionNotes,
        commonPitfalls,
        allowedHints,
        infraHost: String(infraHost).trim(),
        infraPort: Number.isNaN(parsedPort) ? null : parsedPort,
        containerName: String(containerName).trim(),
        externalFileUrl: String(externalFileUrl).trim(),
        tags: String(tags).trim(),
      },
      include: {
        domain: true,
      },
    });

    return NextResponse.json({ challenge }, { status: 201 });
  } catch (error) {
    console.error("POST /api/challenges error:", error);
    const message =
      error instanceof Error && error.message.includes("Unique constraint")
        ? "A challenge with that code already exists."
        : "Failed to create challenge";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
