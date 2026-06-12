"use client";

import { useState, useEffect } from "react";
import axios from "axios";

interface Topic {
  id: string;
  title: string;
  description: string | null;
  _count: {
    feedbacks: number;
  };
}

interface Feedback {
  id: string;
  understandingLevel: number;
  notes: string | null;
}

interface StudentTopicListProps {
  topics: Topic[];
  userId: string;
}

export default function StudentTopicList({
  topics,
  userId,
}: StudentTopicListProps) {
  const [studentFeedback, setStudentFeedback] = useState<
    Record<string, Feedback>
  >({});
  const [expandedTopic, setExpandedTopic] = useState<string | null>(null);
  const [formData, setFormData] = useState<
    Record<string, { understandingLevel: number; notes: string }>
  >({});
  const [submitting, setSubmitting] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchStudentFeedback();
  }, []);

  const fetchStudentFeedback = async () => {
    try {
      const response = await axios.get("/api/feedback");
      const feedbackMap: Record<string, Feedback> = {};
      response.data.forEach((fb: Feedback & { topicId: string }) => {
        feedbackMap[fb.topicId] = fb;
      });
      setStudentFeedback(feedbackMap);

      // Initialize form data with existing feedback
      const initialFormData: Record<
        string,
        { understandingLevel: number; notes: string }
      > = {};
      topics.forEach((topic) => {
        const existing = feedbackMap[topic.id];
        initialFormData[topic.id] = {
          understandingLevel: existing?.understandingLevel || 3,
          notes: existing?.notes || "",
        };
      });
      setFormData(initialFormData);
    } catch (error) {
      console.error("Failed to fetch feedback:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitFeedback = async (topicId: string) => {
    const data = formData[topicId];
    if (!data) return;

    setSubmitting((prev) => ({ ...prev, [topicId]: true }));
    setMessage("");

    try {
      await axios.post("/api/feedback", {
        topicId,
        understandingLevel: parseInt(String(data.understandingLevel)),
        notes: data.notes || undefined,
      });

      setMessage("Feedback submitted successfully!");
      await fetchStudentFeedback();
      setExpandedTopic(null);

      setTimeout(() => setMessage(""), 3000);
    } catch (error: any) {
      setMessage(
        error.response?.data?.error || "Failed to submit feedback"
      );
    } finally {
      setSubmitting((prev) => ({ ...prev, [topicId]: false }));
    }
  };

  if (loading) {
    return <div className="text-center py-12">Loading topics...</div>;
  }

  if (topics.length === 0) {
    return (
      <div className="text-center py-12 bg-white rounded-lg shadow">
        <p className="text-gray-600">No topics available yet.</p>
      </div>
    );
  }

  return (
    <>
      {message && (
        <div
          className={`mb-4 rounded-md p-4 ${
            message.includes("successfully")
              ? "bg-green-50"
              : "bg-red-50"
          }`}
        >
          <p
            className={`text-sm font-medium ${
              message.includes("successfully")
                ? "text-green-800"
                : "text-red-800"
            }`}
          >
            {message}
          </p>
        </div>
      )}

      <h2 className="text-2xl font-bold text-gray-900 mb-6">Topics</h2>
      <div className="space-y-4">
        {topics.map((topic) => {
          const hasFeedback = !!studentFeedback[topic.id];
          const isExpanded = expandedTopic === topic.id;
          const feedback = studentFeedback[topic.id];
          const form = formData[topic.id] || {
            understandingLevel: 3,
            notes: "",
          };

          return (
            <div
              key={topic.id}
              className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow"
            >
              <div
                onClick={() =>
                  setExpandedTopic(isExpanded ? null : topic.id)
                }
                className="p-6 cursor-pointer"
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="text-lg font-medium text-gray-900">
                      {topic.title}
                    </h3>
                    {topic.description && (
                      <p className="text-sm text-gray-600 mt-1">
                        {topic.description}
                      </p>
                    )}
                  </div>
                  <div className="ml-4 text-right">
                    <div className="text-sm text-gray-600">
                      <p>📊 {topic._count.feedbacks} feedbacks</p>
                      {hasFeedback && (
                        <p className="mt-2">
                          ⭐ Your feedback:{" "}
                          <span className="font-medium">
                            {feedback.understandingLevel}/5
                          </span>
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {isExpanded && (
                <div className="border-t border-gray-200 p-6 bg-gray-50">
                  <h4 className="text-sm font-medium text-gray-900 mb-4">
                    Submit Your Feedback
                  </h4>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Understanding Level (1-5)
                      </label>
                      <div className="flex gap-2">
                        {[1, 2, 3, 4, 5].map((level) => (
                          <button
                            key={level}
                            onClick={() =>
                              setFormData((prev) => ({
                                ...prev,
                                [topic.id]: {
                                  ...prev[topic.id],
                                  understandingLevel: level,
                                },
                              }))
                            }
                            className={`px-4 py-2 rounded-md font-medium transition-colors ${
                              form.understandingLevel === level
                                ? "bg-blue-600 text-white"
                                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                            }`}
                          >
                            {level}
                          </button>
                        ))}
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        1 = Don't understand, 5 = Fully understand
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Notes (Optional)
                      </label>
                      <textarea
                        value={form.notes}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            [topic.id]: {
                              ...prev[topic.id],
                              notes: e.target.value,
                            },
                          }))
                        }
                        placeholder="Share any questions or feedback related to this topic..."
                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-gray-900 bg-white placeholder-gray-500 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                        rows={3}
                      />
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => handleSubmitFeedback(topic.id)}
                        disabled={submitting[topic.id]}
                        className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
                      >
                        {submitting[topic.id]
                          ? "Submitting..."
                          : "Submit Feedback"}
                      </button>
                      <button
                        onClick={() => setExpandedTopic(null)}
                        className="flex-1 bg-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-400"
                      >
                        Close
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}
