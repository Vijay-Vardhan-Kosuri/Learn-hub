import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { ADMIN_SIDEBAR_LINKS } from '../../config/navigation';
import { api } from '../../services/api';

interface AdminAnalyticsData {
  categoryDistribution: Array<{
    name: string;
    coursesCount: number;
    enrollmentsCount: number;
  }>;
  quizPassRate: number;
  recentEnrollments: Array<{
    id: string;
    progressPercent: number;
    status: string;
    user: { firstName: string; lastName: string; email: string };
    course: { title: string };
  }>;
  quizAttempts: Array<{
    id: string;
    percentage: number;
    passed: boolean;
    user: { firstName: string; lastName: string };
    quiz: { title: string; course: { title: string } };
  }>;
  certificates: Array<{
    id: string;
    certificateCode: string;
    studentName: string;
    courseTitle: string;
    issuedAt: string;
  }>;
}

export function AdminAnalyticsPage() {
  const [data, setData] = useState<AdminAnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/analytics')
      .then((res) => setData(res.data.data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout
      title="Platform Analytics & Records"
      subtitle="Enrollments, quiz pass rates, category demand, and certificate registry."
      links={ADMIN_SIDEBAR_LINKS}
    >
      {loading || !data ? (
        <div className="h-80 animate-pulse rounded-2xl bg-[#0F172A]" />
      ) : (
        <div className="space-y-8">
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-6 lg:col-span-8">
              <h2 className="text-base font-bold text-white">Enrollments by Category</h2>
              <div className="mt-4 h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.categoryDistribution}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                    <XAxis dataKey="name" tick={{ fill: '#94A3B8', fontSize: 11 }} />
                    <YAxis tick={{ fill: '#94A3B8', fontSize: 11 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0B1120',
                        borderColor: '#334155',
                        borderRadius: '12px',
                      }}
                    />
                    <Bar dataKey="enrollmentsCount" name="Enrollments" fill="#84CC16" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="coursesCount" name="Courses" fill="#38BDF8" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="flex flex-col justify-center rounded-2xl border border-slate-800 bg-[#0F172A] p-6 text-center lg:col-span-4">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Global Quiz Pass Rate
              </p>
              <p className="mt-4 text-5xl font-extrabold text-lime-400">{data.quizPassRate}%</p>
              <p className="mt-2 text-xs text-slate-400">
                Across {data.quizAttempts.length} recent assessment attempt(s)
              </p>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-6">
              <h2 className="text-base font-bold text-white">Certificate Registry</h2>
              <div className="mt-4 space-y-2.5">
                {data.certificates.map((cert) => (
                  <div
                    key={cert.id}
                    className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#070B14] p-3.5 text-xs"
                  >
                    <div>
                      <p className="font-bold text-white">{cert.studentName}</p>
                      <p className="text-slate-400">{cert.courseTitle}</p>
                    </div>
                    <span className="font-mono font-bold text-lime-400">{cert.certificateCode}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-6">
              <h2 className="text-base font-bold text-white">Recent Student Enrollments</h2>
              <div className="mt-4 space-y-2.5">
                {data.recentEnrollments.slice(0, 8).map((enr) => (
                  <div
                    key={enr.id}
                    className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#070B14] p-3.5 text-xs"
                  >
                    <div>
                      <p className="font-bold text-white">
                        {enr.user.firstName} {enr.user.lastName}
                      </p>
                      <p className="text-slate-400">{enr.course.title}</p>
                    </div>
                    <span className="font-mono font-bold text-lime-400">{enr.progressPercent}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
