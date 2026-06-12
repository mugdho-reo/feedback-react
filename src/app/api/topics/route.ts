import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const topicSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  classId: z.string(),
});

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const classId = request.nextUrl.searchParams.get("classId");

    const topics = await prisma.topic.findMany({
      where: classId ? { classId } : { teacherId: session.user.id },
      include: {
        _count: {
          select: { feedbacks: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(topics);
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

    if (session.user.role !== "TEACHER") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const { title, description, classId } = topicSchema.parse(body);

    // Verify teacher owns this class
    const classExists = await prisma.class.findFirst({
      where: {
        id: classId,
        teacherId: session.user.id,
      },
    });

    if (!classExists) {
      return NextResponse.json({ error: "Class not found" }, { status: 404 });
    }

    const topic = await prisma.topic.create({
      data: {
        title,
        description,
        classId,
        teacherId: session.user.id,
      },
    });

    return NextResponse.json(topic, { status: 201 });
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
