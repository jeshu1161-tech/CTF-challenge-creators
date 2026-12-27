import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ensureDomainsSeeded } from "@/lib/seed-domains";

export async function GET() {
  try {
    await ensureDomainsSeeded();

    const domains = await prisma.domain.findMany({
      orderBy: { name: "asc" },
      include: {
        challenges: {
          select: {
            id: true,
            status: true,
            difficulty: true,
          },
        },
      },
    });

    const formatted = domains.map((d) => {
      const counts = {
        total: d.challenges.length,
        DRAFT: 0,
        IN_REVIEW: 0,
        VERIFIED: 0,
        BROKEN: 0,
        ARCHIVED: 0,
      };
      for (const ch of d.challenges) {
        if (ch.status in counts) {
          counts[ch.status as keyof typeof counts]++;
        }
      }
      return {
        id: d.id,
        name: d.name,
        slug: d.slug,
        codePrefix: d.codePrefix,
        description: d.description,
        color: d.color,
        targetCount: d.targetCount,
        counts,
      };
    });

    return NextResponse.json({ domains: formatted });
  } catch (error) {
    console.error("GET /api/domains error:", error);
    return NextResponse.json(
      { error: "Failed to load domains" },
      { status: 500 }
    );
  }
}
