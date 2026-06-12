import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const classSchema = z.object({
  name: z.string().min(1),
  subjectCode: z.string().min(1).optional(),
  series: z.number().int().min(1900).max(2100).optional(),
  section: z.string().min(1).max(2).optional(),
});

// Generate a random 6-character alphanumeric code
function generateClassCode(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (session.user.role !== "TEACHER") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const classes = await prisma.class.findMany({
      where: {
        teacherId: session.user.id,
      },
      include: {
        _count: {
          select: { enrollments: true, topics: true },
        },
      },
    });

    return NextResponse.json(classes);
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
    const { name, subjectCode, series, section } = classSchema.parse(body);

    // Generate unique class code
    let code: string;
    let codeExists = true;
    while (codeExists) {
      code = generateClassCode();
      const existing = await prisma.class.findUnique({
        where: { code },
      });
      codeExists = !!existing;
    }

    const newClass = await prisma.class.create({
      data: {
        name,
        subjectCode,
        series,
        section,
        code: code!,
        teacherId: session.user.id,
      },
    });

    return NextResponse.json(newClass, { status: 201 });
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
