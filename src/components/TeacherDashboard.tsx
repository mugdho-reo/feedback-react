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
  _count: {
    enrollments: number;
    topics: number;
  };
}

export default function TeacherDashboard() {
  const { data: session } = useSession();
  const [classes, setClasses] = useState<Class[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [showNewClassForm, setShowNewClassForm] = useState(false);
  const [editingClassId, setEditingClassId] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSeries, setSelectedSeries] = useState<number | null>(null);
  const [newClass, setNewClass] = useState({
    name: "",
    subjectCode: "",
    series: new Date().getFullYear(),
    section: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchClasses();
  }, []);

  const fetchClasses = async () => {
    try {
      const response = await axios.get("/api/classes");
      setClasses(response.data);
    } catch (err: any) {
      setError("Failed to load classes");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateClass = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (editingClassId) {
        // Update existing class
        const response = await axios.put(
          `/api/classes/${editingClassId}`,
          newClass
        );
        setClasses(
          classes.map((c) => (c.id === editingClassId ? response.data : c))
        );
        setError("");
      } else {
        // Create new class
        const response = await axios.post("/api/classes", newClass);
        setClasses([response.data, ...classes]);
      }
      resetForm();
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to save class");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteClass = async (classId: string) => {
    if (!window.confirm("Are you sure you want to delete this class?")) {
      return;
    }

    try {
      await axios.delete(`/api/classes/${classId}`);
      setClasses(classes.filter((c) => c.id !== classId));
      setError("");
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to delete class");
    }
  };

  const startEditClass = (classItem: Class) => {
    setEditingClassId(classItem.id);
    setNewClass({
      name: classItem.name,
      subjectCode: classItem.subjectCode || "",
      series: classItem.series || new Date().getFullYear(),
      section: classItem.section || "",
    });
    setShowNewClassForm(true);
  };

  const resetForm = () => {
    setShowNewClassForm(false);
    setEditingClassId(null);
    setNewClass({
      name: "",
      subjectCode: "",
      series: new Date().getFullYear(),
      section: "",
    });
  };

  const copyClassCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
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
                Teacher Dashboard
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

        {/* Create New Class Section */}
        <div className="mb-8">
          {!showNewClassForm ? (
            <button
              onClick={() => setShowNewClassForm(true)}
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
            >
              Create New Class
            </button>
          ) : (
            <div className="bg-white rounded-lg shadow p-6 max-w-md">
              <h3 className="text-lg font-medium mb-4">
                {editingClassId ? "Edit Class" : "Create New Class"}
              </h3>
              <form onSubmit={handleCreateClass} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Class Name
                  </label>
                  <input
                    type="text"
                    required
                    value={newClass.name}
                    onChange={(e) =>
                      setNewClass({ ...newClass, name: e.target.value })
                    }
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-gray-900 bg-white placeholder-gray-500 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    placeholder="e.g., Introduction to CS"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Subject Code
                  </label>
                  <input
                    type="text"
                    required
                    value={newClass.subjectCode}
                    onChange={(e) =>
                      setNewClass({ ...newClass, subjectCode: e.target.value })
                    }
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-gray-900 bg-white placeholder-gray-500 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    placeholder="e.g., CS101"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Series
                    </label>
                    <input
                      type="number"
                      required
                      value={newClass.series}
                      onChange={(e) =>
                        setNewClass({ ...newClass, series: parseInt(e.target.value) })
                      }
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-gray-900 bg-white placeholder-gray-500 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                      placeholder="e.g., 24"
                      min="1900"
                      max="2100"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Section
                    </label>
                    <select
                      required
                      value={newClass.section}
                      onChange={(e) =>
                        setNewClass({ ...newClass, section: e.target.value })
                      }
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-gray-900 bg-white placeholder-gray-500 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    >
                      <option value="">Select a section</option>
                      <option value="A">A</option>
                      <option value="B">B</option>
                      <option value="C">C</option>
                    </select>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
                  >
                    {isSubmitting
                      ? "Saving..."
                      : editingClassId
                      ? "Update"
                      : "Create"}
                  </button>
                  <button
                    type="button"
                    onClick={resetForm}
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
                {searchTerm ? "No classes match your search." : "No classes yet. Create one to get started!"}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredClasses.map((classItem) => (
              <div
                key={classItem.id}
                className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow p-6"
              >
                <Link
                  href={`/class/${classItem.id}`}
                  className="block"
                >
                  <h3 className="text-lg font-medium text-gray-900">
                    {classItem.name}
                  </h3>
                  <p className="text-sm text-gray-600 mt-1">
                    {classItem.subjectCode} • Series {classItem.series} • Section {classItem.section}
                  </p>
                  <div className="mt-2 flex items-center gap-2">
                    <p className="text-sm text-gray-500 font-mono bg-gray-100 px-2 py-1 rounded">
                      Code: {classItem.code}
                    </p>
                  </div>
                  <div className="mt-4 space-y-2">
                    <p className="text-sm text-gray-600">
                      📚 {classItem._count?.topics ?? 0} topics
                    </p>
                    <p className="text-sm text-gray-600">
                      👥 {classItem._count?.enrollments ?? 0} students
                    </p>
                  </div>
                </Link>
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    copyClassCode(classItem.code);
                  }}
                  className="w-full mt-2 bg-gray-200 text-gray-800 px-3 py-1 rounded-md hover:bg-gray-300 text-sm flex items-center justify-center gap-2"
                  title="Copy class code"
                >
                  {copiedCode === classItem.code ? (
                    <>
                      ✓ Copied
                    </>
                  ) : (
                    <>
                      📋 Copy Code
                    </>
                  )}
                </button>
                <div className="mt-4 flex gap-2">
                  <button
                    onClick={() => startEditClass(classItem)}
                    className="flex-1 bg-blue-500 text-white px-3 py-2 rounded-md hover:bg-blue-600 text-sm"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeleteClass(classItem.id)}
                    className="flex-1 bg-red-500 text-white px-3 py-2 rounded-md hover:bg-red-600 text-sm"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
            </div>
          );
        })()}
      </div>
    </div>
  );
}
