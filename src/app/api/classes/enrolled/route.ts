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

    if (session.user.role !== "STUDENT") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const enrollments = await prisma.classEnrollment.findMany({
      where: {
        studentId: session.user.id,
      },
      include: {
        class: {
          include: {
            teacher: { select: { id: true, name: true } },
            _count: {
              select: { enrollments: true, topics: true },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    // Transform to return class objects with additional info
    const classes = enrollments.map((e) => ({
      ...e.class,
      enrolledAt: e.createdAt,
    }));

    return NextResponse.json(classes);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
