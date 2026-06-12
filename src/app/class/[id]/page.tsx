"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import axios from "axios";
import { useParams } from "next/navigation";
import jsPDF from "jspdf";

interface Class {
  id: string;
  name: string;
  code: string;
  subjectCode?: string;
  series?: number;
  section?: string;
}

interface Topic {
  id: string;
  title: string;
  description?: string;
  _count: {
    feedbacks: number;
  };
}

interface FeedbackStat {
  topicId: string;
  title: string;
  totalFeedback: number;
  averageUnderstanding: number;
}

export default function ClassPage() {
  const { id } = useParams() as { id: string };
  const { data: session } = useSession();
  const [classData, setClassData] = useState<Class | null>(null);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [analytics, setAnalytics] = useState<FeedbackStat[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [showNewTopicForm, setShowNewTopicForm] = useState(false);
  const [editingTopicId, setEditingTopicId] = useState<string | null>(null);
  const [newTopic, setNewTopic] = useState({ title: "", description: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);

  useEffect(() => {
    fetchClass();
    fetchTopics();
    fetchAnalytics();
  }, [id]);

  const fetchClass = async () => {
    try {
      const response = await axios.get(`/api/classes/${id}`);
      setClassData(response.data);
    } catch (err: any) {
      // Class fetch error is not critical
    }
  };

  const fetchTopics = async () => {
    try {
      const response = await axios.get("/api/topics", {
        params: { classId: id },
      });
      setTopics(response.data);
    } catch (err: any) {
      setError("Failed to load topics");
    } finally {
      setIsLoading(false);
    }
  };

  const fetchAnalytics = async () => {
    try {
      const response = await axios.get("/api/analytics", {
        params: { classId: id },
      });
      setAnalytics(response.data.topics);
    } catch (err: any) {
      // Analytics optional, don't set error
    }
  };

  const handleCreateTopic = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (editingTopicId) {
        // Update existing topic
        const response = await axios.put(`/api/topics/${editingTopicId}`, {
          title: newTopic.title,
          description: newTopic.description,
        });
        setTopics(
          topics.map((t) => (t.id === editingTopicId ? response.data : t))
        );
        setError("");
      } else {
        // Create new topic
        const response = await axios.post("/api/topics", {
          ...newTopic,
          classId: id,
        });
        setTopics([response.data, ...topics]);
      }
      resetTopicForm();
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to save topic");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteTopic = async (topicId: string) => {
    if (!window.confirm("Are you sure you want to delete this topic?")) {
      return;
    }

    try {
      await axios.delete(`/api/topics/${topicId}`);
      setTopics(topics.filter((t) => t.id !== topicId));
      setError("");
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to delete topic");
    }
  };

  const startEditTopic = (topic: Topic) => {
    setEditingTopicId(topic.id);
    setNewTopic({
      title: topic.title,
      description: topic.description || "",
    });
    setShowNewTopicForm(true);
  };

  const resetTopicForm = () => {
    setShowNewTopicForm(false);
    setEditingTopicId(null);
    setNewTopic({ title: "", description: "" });
  };

  const downloadClassSummaryPDF = async () => {
    if (!classData) return;
    
    setIsGeneratingPDF(true);
    try {
      const pdf = new jsPDF();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const pageWidth = pdf.internal.pageSize.getWidth();
      let yPosition = 15;
      const margin = 15;
      const lineHeight = 7;
      const maxWidth = pageWidth - 2 * margin;

      // Title
      pdf.setFontSize(20);
      pdf.text("Class Summary", margin, yPosition);
      yPosition += 10;

      // Class Details
      pdf.setFontSize(12);
      pdf.setFont(undefined, "bold");
      pdf.text("Class Information", margin, yPosition);
      yPosition += 7;

      pdf.setFont(undefined, "normal");
      pdf.setFontSize(10);
      pdf.text(`Name: ${classData.name}`, margin, yPosition);
      yPosition += lineHeight;
      
      if (classData.subjectCode) {
        pdf.text(`Subject Code: ${classData.subjectCode}`, margin, yPosition);
        yPosition += lineHeight;
      }
      
      if (classData.series) {
        pdf.text(`Series: ${classData.series}`, margin, yPosition);
        yPosition += lineHeight;
      }
      
      if (classData.section) {
        pdf.text(`Section: ${classData.section}`, margin, yPosition);
        yPosition += lineHeight;
      }
      
      pdf.text(`Class Code: ${classData.code}`, margin, yPosition);
      yPosition += lineHeight;
      
      pdf.text(`Total Topics: ${topics.length}`, margin, yPosition);
      yPosition += 10;

      // Topics Details
      pdf.setFont(undefined, "bold");
      pdf.text("Topics Overview", margin, yPosition);
      yPosition += 7;

      pdf.setFont(undefined, "normal");
      topics.forEach((topic, index) => {
        // Check if we need a new page
        if (yPosition > pageHeight - 20) {
          pdf.addPage();
          yPosition = margin;
        }

        const colorCode = getTopicColorCode(topic.id);
        const feedback = topic._count.feedbacks;
        const avg = getAverageUnderstanding(topic.id);

        pdf.text(`${index + 1}. ${topic.title}`, margin, yPosition);
        yPosition += lineHeight;

        if (topic.description) {
          const descLines = pdf.splitTextToSize(topic.description, maxWidth - 10);
          pdf.text(descLines, margin + 5, yPosition);
          yPosition += descLines.length * (lineHeight - 2);
        }

        pdf.text(
          `Feedbacks: ${feedback} | Avg Understanding: ${avg}/5 | Status: ${colorCode.label}`,
          margin + 5,
          yPosition
        );
        yPosition += lineHeight;
        yPosition += 3;
      });

      pdf.save(`${classData.name}_Summary.pdf`);
    } catch (err: any) {
      setError("Failed to generate PDF");
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  const getAverageUnderstanding = (topicId: string) => {
    const stat = analytics.find((a) => a.topicId === topicId);
    return stat ? stat.averageUnderstanding.toFixed(1) : "-";
  };

  const getTopicColorCode = (topicId: string) => {
    const avg = parseFloat(getAverageUnderstanding(topicId));
    
    if (isNaN(avg)) {
      return { borderColor: "border-gray-300", bgColor: "bg-gray-50", label: "No Feedback" };
    }
    
    if (avg >= 4) {
      return { borderColor: "border-green-500", bgColor: "bg-green-50", label: "Excellent" };
    } else if (avg >= 3) {
      return { borderColor: "border-blue-500", bgColor: "bg-blue-50", label: "Good" };
    } else if (avg >= 2) {
      return { borderColor: "border-yellow-500", bgColor: "bg-yellow-50", label: "Fair" };
    } else {
      return { borderColor: "border-red-500", bgColor: "bg-red-50", label: "Poor" };
    }
  };

  if (isLoading) {
    return <div className="text-center py-12">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <nav className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium mr-4"
              >
                ← Back to Dashboard
              </Link>
              <h1 className="text-2xl font-bold text-gray-900">Topics</h1>
            </div>
            <button
              onClick={downloadClassSummaryPDF}
              disabled={isGeneratingPDF || !classData}
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isGeneratingPDF ? "Generating PDF..." : "📥 Download Summary"}
            </button>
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

        {/* Create New Topic Section */}
        <div className="mb-8">
          {!showNewTopicForm ? (
            <button
              onClick={() => setShowNewTopicForm(true)}
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
            >
              Add Topic
            </button>
          ) : (
            <div className="bg-white rounded-lg shadow p-6 max-w-md">
              <h3 className="text-lg font-medium mb-4">
                {editingTopicId ? "Edit Topic" : "Add New Topic"}
              </h3>
              <form onSubmit={handleCreateTopic} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Topic Title
                  </label>
                  <input
                    type="text"
                    required
                    value={newTopic.title}
                    onChange={(e) =>
                      setNewTopic({ ...newTopic, title: e.target.value })
                    }
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-gray-900 bg-white placeholder-gray-500 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    placeholder="e.g., Variables and Data Types"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Description (Optional)
                  </label>
                  <textarea
                    value={newTopic.description}
                    onChange={(e) =>
                      setNewTopic({ ...newTopic, description: e.target.value })
                    }
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-gray-900 bg-white placeholder-gray-500 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    placeholder="Brief description"
                    rows={3}
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
                  >
                    {isSubmitting
                      ? "Saving..."
                      : editingTopicId
                      ? "Update"
                      : "Create"}
                  </button>
                  <button
                    type="button"
                    onClick={resetTopicForm}
                    className="flex-1 bg-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-400"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>

        {/* Topics List */}
        {topics.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <p className="text-gray-600">
              No topics yet. Create one to enable student feedback!
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {topics.map((topic) => {
              const colorCode = getTopicColorCode(topic.id);
              return (
                <div
                  key={topic.id}
                  className={`${colorCode.bgColor} border-l-4 ${colorCode.borderColor} rounded-lg shadow hover:shadow-lg transition-shadow p-6`}
                >
                  <Link
                    href={`/topic/${topic.id}/feedback`}
                    className="block"
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className="text-lg font-medium text-gray-900">
                            {topic.title}
                          </h3>
                          <span className={`text-xs font-semibold px-2 py-1 rounded-full ${
                            colorCode.borderColor === "border-green-500" ? "bg-green-100 text-green-800" :
                            colorCode.borderColor === "border-blue-500" ? "bg-blue-100 text-blue-800" :
                            colorCode.borderColor === "border-yellow-500" ? "bg-yellow-100 text-yellow-800" :
                            colorCode.borderColor === "border-red-500" ? "bg-red-100 text-red-800" :
                            "bg-gray-100 text-gray-800"
                          }`}>
                            {colorCode.label}
                          </span>
                        </div>
                        {topic.description && (
                          <p className="mt-2 text-sm text-gray-600">
                            {topic.description}
                          </p>
                        )}
                      </div>
                      <div className="ml-4 text-right">
                        <div className="text-sm text-gray-600">
                          <p>📊 {topic._count?.feedbacks ?? 0} feedbacks</p>
                          <p className="mt-2">
                            ⭐ Avg Understanding:{" "}
                            <span className="font-medium">
                              {getAverageUnderstanding(topic.id)}/5
                            </span>
                          </p>
                        </div>
                      </div>
                    </div>
                  </Link>
                  <div className="mt-4 flex gap-2">
                    <button
                      onClick={() => startEditTopic(topic)}
                      className="flex-1 bg-blue-500 text-white px-3 py-2 rounded-md hover:bg-blue-600 text-sm"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteTopic(topic.id)}
                      className="flex-1 bg-red-500 text-white px-3 py-2 rounded-md hover:bg-red-600 text-sm"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
