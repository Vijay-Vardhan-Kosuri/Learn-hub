import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { STUDENT_SIDEBAR_LINKS } from '../../config/navigation';
import { api } from '../../services/api';

interface ProgressResponse {
  summary: {
    totalCourses: number;
    completedCourses: number;
    totalCompletedLessons: number;
    totalWatchMinutes: number;
    averageQuizScore: number;
  };
  courseProgress: Array<{
    courseId: string;
    courseTitle: string;
    category: string;
    status: string;
    progressPercent: number;
    completedLessons: number;
    totalLessons: number;
  }>;
  quizAttempts: Array<{
    id: string;
    attemptNumber: number;
    score: number;
    totalMarks: number;
    percentage: number;
    passed: boolean;
    submittedAt: string;
    quiz: {
      id: string;
      title: string;
      course: { title: string };
    };
  }>;
}

export function StudentProgressPage() {
  const [data, setData] = useState<ProgressResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/student/progress')
      .then((res) => setData(res.data.data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout
      title="Learning Progress & Analytics"
      subtitle="Detailed breakdown of lesson completion and quiz performance."
      links={STUDENT_SIDEBAR_LINKS}
    >
      {loading || !data ? (
        <div className="h-80 animate-pulse rounded-2xl bg-[#0F172A]" />
      ) : (
        <div className="space-y-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-5">
              <p className="text-xs text-slate-400">Enrolled</p>
              <p className="mt-2 text-2xl font-extrabold text-white">{data.summary.totalCourses}</p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-5">
              <p className="text-xs text-slate-400">Completed Courses</p>
              <p className="mt-2 text-2xl font-extrabold text-emerald-400">
                {data.summary.completedCourses}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-5">
              <p className="text-xs text-slate-400">Lessons Finished</p>
              <p className="mt-2 text-2xl font-extrabold text-lime-400">
                {data.summary.totalCompletedLessons}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-5">
              <p className="text-xs text-slate-400">Watch Time</p>
              <p className="mt-2 text-2xl font-extrabold text-white">
                {data.summary.totalWatchMinutes}m
              </p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-5">
              <p className="text-xs text-slate-400">Avg. Quiz Score</p>
              <p className="mt-2 text-2xl font-extrabold text-amber-300">
                {data.summary.averageQuizScore}%
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-6">
            <h2 className="text-base font-bold text-white">Course Progress Breakdown</h2>
            <div className="mt-4 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.courseProgress}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                  <XAxis dataKey="courseTitle" tick={{ fill: '#94A3B8', fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fill: '#94A3B8', fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0B1120',
                      borderColor: '#334155',
                      borderRadius: '12px',
                    }}
                  />
                  <Bar dataKey="progressPercent" fill="#84CC16" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-6">
            <h2 className="text-base font-bold text-white">Quiz Attempt History</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-800 text-slate-400">
                  <tr>
                    <th className="py-3 pr-4">Quiz</th>
                    <th className="py-3 pr-4">Course</th>
                    <th className="py-3 pr-4">Attempt</th>
                    <th className="py-3 pr-4">Score</th>
                    <th className="py-3 pr-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {data.quizAttempts.map((a) => (
                    <tr key={a.id}>
                      <td className="py-3 pr-4 font-semibold text-white">{a.quiz.title}</td>
                      <td className="py-3 pr-4 text-slate-400">{a.quiz.course.title}</td>
                      <td className="py-3 pr-4 text-slate-300">#{a.attemptNumber}</td>
                      <td className="py-3 pr-4 font-mono text-white">
                        {a.score}/{a.totalMarks} ({a.percentage}%)
                      </td>
                      <td className="py-3 pr-4">
                        <span
                          className={`rounded-full px-2.5 py-0.5 font-bold ${
                            a.passed
                              ? 'bg-emerald-500/15 text-emerald-300'
                              : 'bg-rose-500/15 text-rose-300'
                          }`}
                        >
                          {a.passed ? 'Passed' : 'Failed'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {data.quizAttempts.length === 0 && (
                <p className="py-6 text-center text-xs text-slate-500">No quiz attempts yet.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
