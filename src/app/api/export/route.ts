import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const domainSlug = searchParams.get("domain");

    const challenges = await prisma.challenge.findMany({
      where:
        domainSlug && domainSlug !== "all"
          ? { domain: { slug: domainSlug } }
          : undefined,
      orderBy: { code: "asc" },
      include: {
        domain: {
          select: { name: true, slug: true, codePrefix: true },
        },
        clarifications: {
          select: {
            question: true,
            officialAnswer: true,
            answeredBy: true,
            isPublicFaq: true,
            createdAt: true,
          },
        },
      },
    });

    return new NextResponse(JSON.stringify({ exportedAt: new Date().toISOString(), count: challenges.length, challenges }, null, 2), {
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": `attachment; filename="xploitx-challenges-export.json"`,
      },
    });
  } catch (error) {
    console.error("GET /api/export error:", error);
    return NextResponse.json(
      { error: "Failed to export challenges" },
      { status: 500 }
    );
  }
}
