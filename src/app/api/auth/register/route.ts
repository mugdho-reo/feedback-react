import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { z } from "zod";

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().min(2),
  role: z.enum(["TEACHER", "STUDENT"]),
  roll: z.string().optional(), // Roll number for students
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password, name, role, roll } = registerSchema.parse(body);

    // Roll is required for students
    if (role === "STUDENT" && !roll) {
      return NextResponse.json(
        { error: "Roll number is required for students" },
        { status: 400 }
      );
    }

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "User with this email already exists" },
        { status: 400 }
      );
    }

    const hashedPassword = bcrypt.hashSync(password, 10);

    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        role,
        roll: role === "STUDENT" ? roll : undefined,
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        roll: true,
      },
    });

    return NextResponse.json(user, { status: 201 });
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
