import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const { question, officialAnswer, answeredBy, isPublicFaq = false } = body;

    if (!question || !officialAnswer || !answeredBy) {
      return NextResponse.json(
        { error: "question, officialAnswer, and answeredBy are required" },
        { status: 400 }
      );
    }

    const clarification = await prisma.clarificationLog.create({
      data: {
        challengeId: id,
        question: String(question).trim(),
        officialAnswer: String(officialAnswer).trim(),
        answeredBy: String(answeredBy).trim(),
        isPublicFaq: Boolean(isPublicFaq),
      },
    });

    return NextResponse.json({ clarification }, { status: 201 });
  } catch (error) {
    console.error("POST /api/challenges/[id]/clarifications error:", error);
    return NextResponse.json(
      { error: "Failed to log clarification" },
      { status: 400 }
    );
  }
}
