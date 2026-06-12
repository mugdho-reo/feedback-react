"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import axios from "axios";
import { useParams } from "next/navigation";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

interface Feedback {
  id: string;
  student: {
    id: string;
    name: string;
    email: string;
    roll?: string;
  };
  understandingLevel: number;
  notes?: string;
  createdAt: string;
}

export default function TopicFeedbackPage() {
  const { id } = useParams() as { id: string };
  const { data: session } = useSession();
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [topic, setTopic] = useState<any>(null);

  useEffect(() => {
    fetchFeedback();
  }, [id]);

  const fetchFeedback = async () => {
    try {
      const response = await axios.get("/api/feedback", {
        params: { topicId: id },
      });
      setFeedbacks(response.data);
      if (response.data.length > 0) {
        setTopic(response.data[0].topic);
      }
    } catch (err: any) {
      setError("Failed to load feedback");
    } finally {
      setIsLoading(false);
    }
  };

  const getUnderstandingStats = () => {
    const stats: { [key: number]: number } = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };

    feedbacks.forEach((f) => {
      stats[f.understandingLevel]++;
    });

    return Object.entries(stats).map(([level, count]) => ({
      name: `Level ${level}`,
      value: count,
    }));
  };

  const getBarChartData = () => {
    const stats: { [key: number]: number } = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };

    feedbacks.forEach((f) => {
      stats[f.understandingLevel]++;
    });

    return Object.entries(stats).map(([level, count]) => ({
      level: `${level}`,
      students: count,
    }));
  };

  const COLORS = ["#ef4444", "#f97316", "#eab308", "#84cc16", "#22c55e"];

  if (isLoading) {
    return <div className="text-center py-12">Loading...</div>;
  }

  const averageUnderstanding =
    feedbacks.length > 0
      ? (
          feedbacks.reduce((sum, f) => sum + f.understandingLevel, 0) /
          feedbacks.length
        ).toFixed(1)
      : 0;

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <nav className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center">
              <Link href="/dashboard" className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium mr-4">
                ← Back to Dashboard
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  {topic?.title}
                </h1>
                <p className="text-sm text-gray-600">
                  Feedback Analysis ({feedbacks.length} responses)
                </p>
              </div>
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

        {feedbacks.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <p className="text-gray-600">No feedback yet for this topic</p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-blue-50 rounded-lg shadow p-6">
                <p className="text-sm text-blue-700 font-medium">Total Feedback</p>
                <p className="text-3xl font-bold text-blue-900 mt-2">
                  {feedbacks.length}
                </p>
              </div>
              <div className="bg-green-50 rounded-lg shadow p-6">
                <p className="text-sm text-green-700 font-medium">
                  Average Understanding
                </p>
                <p className="text-3xl font-bold text-green-900 mt-2">
                  {averageUnderstanding}/5
                </p>
              </div>
              <div className="bg-purple-50 rounded-lg shadow p-6">
                <p className="text-sm text-purple-700 font-medium">
                  Understanding Rate
                </p>
                <p className="text-3xl font-bold text-purple-900 mt-2">
                  {(
                    (feedbacks.filter((f) => f.understandingLevel >= 4).length /
                      feedbacks.length) *
                    100
                  ).toFixed(0)}
                  %
                </p>
              </div>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Bar Chart */}
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  Understanding Distribution
                </h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={getBarChartData()}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="level" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="students" fill="#3b82f6" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Pie Chart */}
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  Response Distribution
                </h3>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={getUnderstandingStats()}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value }) => `${name}: ${value}`}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {getUnderstandingStats().map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Student Feedback List */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">
                  Student Responses
                </h3>
              </div>
              <div className="divide-y">
                {feedbacks.map((feedback) => (
                  <div key={feedback.id} className="px-6 py-4">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-gray-900">
                            {feedback.student.name}
                          </p>
                          {feedback.student.roll && (
                            <span className="text-xs bg-gray-200 text-gray-800 px-2 py-1 rounded font-mono">
                              {feedback.student.roll}
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-gray-600">
                          {feedback.student.email}
                        </p>
                        {feedback.notes && (
                          <p className="mt-2 text-sm text-gray-700">
                            <span className="font-medium">Notes:</span>{" "}
                            {feedback.notes}
                          </p>
                        )}
                      </div>
                      <div className="ml-4 text-right">
                        <div className="inline-flex items-center px-3 py-1 rounded-full bg-gray-100">
                          <span className="text-sm font-medium text-gray-800">
                            ⭐ {feedback.understandingLevel}/5
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 mt-2">
                          {new Date(feedback.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
