import { getServerSession } from "next-auth/next";
import { redirect } from "next/navigation";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";
import StudentTopicList from "@/components/StudentTopicList";

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function StudentClassPage({ params }: PageProps) {
  const { id } = await params;
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "STUDENT") {
    redirect("/login");
  }

  // Verify student is enrolled in this class
  const enrollment = await prisma.classEnrollment.findFirst({
    where: {
      classId: id,
      studentId: session.user.id,
    },
  });

  if (!enrollment) {
    redirect("/dashboard");
  }

  // Get class with topics
  const classData = await prisma.class.findUnique({
    where: { id },
    include: {
      teacher: { select: { id: true, name: true } },
      topics: {
        include: {
          _count: { select: { feedbacks: true } },
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!classData) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <nav className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <a href="/dashboard" className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium mb-4">
            ← Back to Dashboard
          </a>
          <h1 className="text-3xl font-bold text-gray-900 mt-2">
            {classData.name}
          </h1>
          <p className="text-gray-600 mt-1">
            👨‍🏫 Taught by {classData.teacher.name} • Code: {classData.code}
          </p>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <StudentTopicList topics={classData.topics} userId={session.user.id} />
      </div>
    </div>
  );
}
