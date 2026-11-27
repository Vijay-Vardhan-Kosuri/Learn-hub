import { useEffect, useState } from 'react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { INSTRUCTOR_SIDEBAR_LINKS } from '../../config/navigation';
import { api } from '../../services/api';

interface InstructorStudentsData {
  enrollments: Array<{
    id: string;
    progressPercent: number;
    status: string;
    enrolledAt: string;
    user: { firstName: string; lastName: string; email: string };
    course: { title: string };
  }>;
  quizAttempts: Array<{
    id: string;
    percentage: number;
    passed: boolean;
    createdAt: string;
    user: { firstName: string; lastName: string; email: string };
    quiz: { title: string; course: { title: string } };
  }>;
}

export function InstructorStudentsPage() {
  const [data, setData] = useState<InstructorStudentsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/instructor/students')
      .then((res) => setData(res.data.data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout
      title="Enrolled Students"
      subtitle="Monitor learner progress and assessment results across your courses."
      links={INSTRUCTOR_SIDEBAR_LINKS}
    >
      {loading || !data ? (
        <div className="h-72 animate-pulse rounded-2xl bg-[#0F172A]" />
      ) : (
        <div className="space-y-8">
          <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-6">
            <h2 className="text-base font-bold text-white">Student Enrollments</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-800 text-slate-400">
                  <tr>
                    <th className="py-3 pr-4">Student</th>
                    <th className="py-3 pr-4">Course</th>
                    <th className="py-3 pr-4">Progress</th>
                    <th className="py-3 pr-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {data.enrollments.map((e) => (
                    <tr key={e.id}>
                      <td className="py-3 pr-4">
                        <p className="font-bold text-white">
                          {e.user.firstName} {e.user.lastName}
                        </p>
                        <p className="text-slate-400">{e.user.email}</p>
                      </td>
                      <td className="py-3 pr-4 text-slate-200">{e.course.title}</td>
                      <td className="py-3 pr-4 font-mono text-lime-400">{e.progressPercent}%</td>
                      <td className="py-3 pr-4">
                        <span className="rounded-full bg-slate-800 px-2.5 py-0.5 font-semibold text-slate-200">
                          {e.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-6">
            <h2 className="text-base font-bold text-white">Quiz Performance</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-800 text-slate-400">
                  <tr>
                    <th className="py-3 pr-4">Student</th>
                    <th className="py-3 pr-4">Quiz</th>
                    <th className="py-3 pr-4">Course</th>
                    <th className="py-3 pr-4">Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {data.quizAttempts.map((a) => (
                    <tr key={a.id}>
                      <td className="py-3 pr-4 font-bold text-white">
                        {a.user.firstName} {a.user.lastName}
                      </td>
                      <td className="py-3 pr-4 text-slate-200">{a.quiz.title}</td>
                      <td className="py-3 pr-4 text-slate-400">{a.quiz.course.title}</td>
                      <td className="py-3 pr-4">
                        <span
                          className={`rounded-full px-2.5 py-0.5 font-bold ${
                            a.passed
                              ? 'bg-emerald-500/15 text-emerald-300'
                              : 'bg-rose-500/15 text-rose-300'
                          }`}
                        >
                          {a.percentage}% ({a.passed ? 'Passed' : 'Failed'})
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
