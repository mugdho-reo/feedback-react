import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (session.user.role !== "TEACHER") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const classId = request.nextUrl.searchParams.get("classId");

    // Get all topics for the teacher (or specific class if provided)
    const topics = await prisma.topic.findMany({
      where: {
        teacherId: session.user.id,
        ...(classId && { classId }),
      },
    });

    const topicIds = topics.map((t: any) => t.id);

    // Get feedback statistics for each topic
    const feedbackStats = await prisma.feedback.groupBy({
      by: ["topicId"],
      where: {
        topicId: { in: topicIds },
      },
      _avg: {
        understandingLevel: true,
      },
      _count: true,
    });

    // Enrich with topic information
    const analytics = topics.map((topic: any) => {
      const stat = feedbackStats.find((s: any) => s.topicId === topic.id);

      return {
        topicId: topic.id,
        title: topic.title,
        totalFeedback: stat?._count || 0,
        averageUnderstanding: stat?._avg.understandingLevel || 0,
      };
    });

    return NextResponse.json({
      classId,
      topics: analytics,
      overallAverageUnderstanding:
        analytics.length > 0
          ? (
              analytics.reduce(
                (sum: any, t: any) => sum + t.averageUnderstanding,
                0
              ) / analytics.length
            ).toFixed(2)
          : 0,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
