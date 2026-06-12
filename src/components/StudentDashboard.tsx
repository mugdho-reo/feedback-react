"use client";

import { useEffect, useState } from "react";
import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import axios from "axios";

interface Class {
  id: string;
  name: string;
  code: string;
  subjectCode?: string;
  series?: number;
  section?: string;
  teacherId: string;
  teacher: {
    id: string;
    name: string;
  };
  _count: {
    enrollments: number;
    topics: number;
  };
  enrolledAt: string;
}

export default function StudentDashboard() {
  const { data: session } = useSession();
  const [classes, setClasses] = useState<Class[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [showEnrollForm, setShowEnrollForm] = useState(false);
  const [enrollCode, setEnrollCode] = useState("");
  const [isEnrolling, setIsEnrolling] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSeries, setSelectedSeries] = useState<number | null>(null);

  useEffect(() => {
    fetchEnrolledClasses();
  }, []);

  const fetchEnrolledClasses = async () => {
    try {
      const response = await axios.get("/api/classes/enrolled");
      setClasses(response.data);
      setError("");
    } catch (err: any) {
      setError("Failed to load enrolled classes");
    } finally {
      setIsLoading(false);
    }
  };

  const handleEnroll = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsEnrolling(true);
    setError("");

    try {
      await axios.post("/api/classes/enroll", { classCode: enrollCode });
      setEnrollCode("");
      setShowEnrollForm(false);
      await fetchEnrolledClasses();
    } catch (err: any) {
      setError(
        err.response?.data?.error || "Failed to enroll in class"
      );
    } finally {
      setIsEnrolling(false);
    }
  };

  if (isLoading) {
    return <div className="text-center py-12">Loading...</div>;
  }

  return (
    <div className="relative min-h-screen">
      {/* Header */}
      <nav className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-gray-900">
                Student Dashboard
              </h1>
            </div>
            <div className="flex items-center">
              <span className="text-sm text-gray-700 mr-4">
                Welcome, {session?.user?.name}
              </span>
              <button
                onClick={() => signOut({ callbackUrl: "/login" })}
                className="py-2 px-4 rounded-md text-sm font-medium text-white bg-red-600 hover:bg-red-700"
              >
                Sign out
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        {error && (
          <div className="mb-4 rounded-md bg-red-50 p-4">
            <p className="text-sm font-medium text-red-800">{error}</p>
          </div>
        )}

        {/* Search and Filter Section */}
        <div className="mb-8 space-y-4">
          <input
            type="text"
            placeholder="Search by class name or subject code..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-900 bg-white placeholder-gray-500 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          />
          <select
            value={selectedSeries || ""}
            onChange={(e) => setSelectedSeries(e.target.value ? parseInt(e.target.value) : null)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-900 bg-white placeholder-gray-500 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">Filter by Series (All)</option>
            {Array.from(new Set(classes.map((c) => c.series).filter((s) => s !== undefined))).sort((a, b) => (b as number) - (a as number)).map((series) => (
              <option key={series} value={series}>
                Series {series}
              </option>
            ))}
          </select>
        </div>

        {/* Enroll Section */}
        <div className="mb-8">
          {!showEnrollForm ? (
            <button
              onClick={() => setShowEnrollForm(true)}
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
            >
              Enroll in Class
            </button>
          ) : (
            <div className="bg-white rounded-lg shadow p-6 max-w-md">
              <h3 className="text-lg font-medium mb-4 text-gray-900">
                Enroll in Class
              </h3>
              <form onSubmit={handleEnroll} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Class Code
                  </label>
                  <input
                    type="text"
                    required
                    value={enrollCode}
                    onChange={(e) => setEnrollCode(e.target.value.toUpperCase())}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-gray-900 bg-white placeholder-gray-500 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    placeholder="e.g., CS101"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Ask your teacher for the class code
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={isEnrolling}
                    className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
                  >
                    {isEnrolling ? "Enrolling..." : "Enroll"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowEnrollForm(false)}
                    className="flex-1 bg-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-400"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>

        {/* Classes Grid */}
        {(() => {
          const filteredClasses = classes.filter((classItem) => {
            const matchesSearch = !searchTerm || classItem.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
              (classItem.subjectCode || "").toLowerCase().includes(searchTerm.toLowerCase());
            const matchesSeries = !selectedSeries || classItem.series === selectedSeries;
            return matchesSearch && matchesSeries;
          });
          return filteredClasses.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-lg shadow">
              <p className="text-gray-600">
                {searchTerm
                  ? "No classes match your search."
                  : showEnrollForm
                  ? "No classes enrolled. Use the form above to enroll."
                  : "No classes enrolled yet. Enroll using a class code to get started!"}
              </p>
            </div>
          ) : (
            <>
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                Your Classes
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredClasses.map((classItem) => (
                <Link
                  key={classItem.id}
                  href={`/student/class/${classItem.id}`}
                  className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow p-6"
                >
                  <h3 className="text-lg font-medium text-gray-900">
                    {classItem.name}
                  </h3>
                  <p className="text-sm text-gray-600 mt-1">
                    {classItem.subjectCode} • Code: {classItem.code}
                  </p>
                  <p className="text-sm text-gray-600 mt-2">
                    👨‍🏫 {classItem.teacher.name}
                  </p>
                  <div className="mt-4 space-y-2">
                    <p className="text-sm text-gray-600">
                      📚 {classItem._count.topics} topics
                    </p>
                    <p className="text-sm text-gray-600">
                      👥 {classItem._count.enrollments} students
                    </p>
                  </div>
                </Link>
              ))}
              </div>
            </>
          );
        })()}
      </div>
    </div>
  );
}
