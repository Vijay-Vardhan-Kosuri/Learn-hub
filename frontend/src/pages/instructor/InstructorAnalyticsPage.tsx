import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { INSTRUCTOR_SIDEBAR_LINKS } from '../../config/navigation';
import { api } from '../../services/api';

interface CourseMetric {
  courseId: string;
  title: string;
  status: string;
  enrollmentsCount: number;
  completedCount: number;
  certificatesIssued: number;
  avgProgress: number;
  avgQuizScore: number;
}

export function InstructorAnalyticsPage() {
  const [metrics, setMetrics] = useState<CourseMetric[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/instructor/analytics')
      .then((res) => setMetrics(res.data.data.courseMetrics))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout
      title="Instructor Analytics"
      subtitle="Enrollments, completion metrics, and assessment outcomes by course."
      links={INSTRUCTOR_SIDEBAR_LINKS}
    >
      {loading ? (
        <div className="h-72 animate-pulse rounded-2xl bg-[#0F172A]" />
      ) : (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-6">
            <h2 className="text-base font-bold text-white">Course Engagement &amp; Outcomes</h2>
            <div className="mt-4 h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={metrics}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                  <XAxis dataKey="title" tick={{ fill: '#94A3B8', fontSize: 10 }} />
                  <YAxis tick={{ fill: '#94A3B8', fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0B1120',
                      borderColor: '#334155',
                      borderRadius: '12px',
                    }}
                  />
                  <Legend />
                  <Bar dataKey="avgProgress" name="Avg Progress %" fill="#84CC16" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="avgQuizScore" name="Avg Quiz Score %" fill="#38BDF8" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {metrics.map((m) => (
              <div key={m.courseId} className="rounded-2xl border border-slate-800 bg-[#0F172A] p-5">
                <h3 className="text-sm font-bold text-white">{m.title}</h3>
                <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-xl bg-[#070B14] p-3">
                    <p className="text-slate-400">Enrollments</p>
                    <p className="mt-1 text-lg font-extrabold text-white">{m.enrollmentsCount}</p>
                  </div>
                  <div className="rounded-xl bg-[#070B14] p-3">
                    <p className="text-slate-400">Certificates</p>
                    <p className="mt-1 text-lg font-extrabold text-amber-300">
                      {m.certificatesIssued}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
