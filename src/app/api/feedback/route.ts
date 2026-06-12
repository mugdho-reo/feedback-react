import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const feedbackSchema = z.object({
  topicId: z.string(),
  understandingLevel: z.number().min(1).max(5),
  notes: z.string().optional(),
});

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const topicId = request.nextUrl.searchParams.get("topicId");

    // Students see their own feedback, teachers see feedback for their topics
    let feedbackQuery: any = {};

    if (session.user.role === "STUDENT") {
      feedbackQuery.studentId = session.user.id;
    } else if (session.user.role === "TEACHER") {
      feedbackQuery.topic = {
        teacherId: session.user.id,
      };
    }

    if (topicId) {
      feedbackQuery.topicId = topicId;
    }

    const feedbacks = await prisma.feedback.findMany({
      where: feedbackQuery,
      include: {
        student: { select: { id: true, name: true, email: true, roll: true } },
        topic: { select: { id: true, title: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(feedbacks);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (session.user.role !== "STUDENT") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const { topicId, understandingLevel, notes } = feedbackSchema.parse(body);

    // Check if topic exists
    const topic = await prisma.topic.findUnique({
      where: { id: topicId },
    });

    if (!topic) {
      return NextResponse.json({ error: "Topic not found" }, { status: 404 });
    }

    const feedback = await prisma.feedback.upsert({
      where: {
        studentId_topicId: {
          studentId: session.user.id,
          topicId,
        },
      },
      update: {
        understandingLevel,
        notes,
      },
      create: {
        studentId: session.user.id,
        topicId,
        understandingLevel,
        notes,
      },
    });

    return NextResponse.json(feedback, { status: 201 });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid input", details: error.issues },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
