import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  BookOpen,
  ClipboardCheck,
  GraduationCap,
  UserCheck,
  Users,
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { ADMIN_SIDEBAR_LINKS } from '../../config/navigation';
import { api } from '../../services/api';

interface AdminDashboardData {
  stats: {
    totalStudents: number;
    totalInstructors: number;
    totalCourses: number;
    publishedCourses: number;
    pendingApprovals: number;
    totalEnrollments: number;
    totalCertificates: number;
  };
  recentRegistrations: Array<{
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: string;
    isActive: boolean;
    createdAt: string;
  }>;
  coursePerformance: Array<{
    id: string;
    title: string;
    status: string;
    category: string;
    instructor: string;
    enrollments: number;
    certificates: number;
  }>;
}

export function AdminDashboard() {
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/dashboard')
      .then((res) => setData(res.data.data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout
      title="Admin Control Center"
      subtitle="Platform-wide governance, approvals, users, and analytics."
      links={ADMIN_SIDEBAR_LINKS}
    >
      {loading || !data ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-[#0F172A]" />
          ))}
        </div>
      ) : (
        <div className="space-y-8">
          {/* Stat Grid */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase text-slate-400">
                  Registered Students
                </span>
                <Users className="h-5 w-5 text-lime-400" />
              </div>
              <p className="mt-3 text-3xl font-extrabold text-white">{data.stats.totalStudents}</p>
              <p className="mt-1 text-xs text-slate-400">
                {data.stats.totalEnrollments} total enrollments
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase text-slate-400">Instructors</span>
                <UserCheck className="h-5 w-5 text-sky-400" />
              </div>
              <p className="mt-3 text-3xl font-extrabold text-white">
                {data.stats.totalInstructors}
              </p>
              <Link
                to="/admin/instructors"
                className="mt-1 inline-block text-xs text-sky-400 hover:underline"
              >
                Review applications →
              </Link>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase text-slate-400">
                  Total Courses
                </span>
                <BookOpen className="h-5 w-5 text-emerald-400" />
              </div>
              <p className="mt-3 text-3xl font-extrabold text-white">{data.stats.totalCourses}</p>
              <p className="mt-1 text-xs text-emerald-400">
                {data.stats.publishedCourses} published live
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase text-slate-400">
                  Pending Approvals
                </span>
                <ClipboardCheck className="h-5 w-5 text-amber-400" />
              </div>
              <p className="mt-3 text-3xl font-extrabold text-amber-300">
                {data.stats.pendingApprovals}
              </p>
              <Link
                to="/admin/approvals"
                className="mt-1 inline-block text-xs font-semibold text-amber-300 hover:underline"
              >
                Open approval queue →
              </Link>
            </div>
          </div>

          {/* Analytics Chart + Recent Registrations */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-6 lg:col-span-7">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-white">Course Performance (Enrollments)</h2>
                <span className="inline-flex items-center gap-1.5 text-xs text-amber-300">
                  <Award className="h-4 w-4" />
                  {data.stats.totalCertificates} certificates issued
                </span>
              </div>
              <div className="mt-4 h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.coursePerformance}>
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
                    <Bar dataKey="enrollments" fill="#84CC16" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="certificates" fill="#FACC15" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-6 lg:col-span-5">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-base font-bold text-white">
                  <GraduationCap className="h-5 w-5 text-lime-400" />
                  Recent Registrations
                </h2>
                <Link to="/admin/users" className="text-xs font-semibold text-lime-400">
                  Manage users →
                </Link>
              </div>
              <div className="mt-4 space-y-3">
                {data.recentRegistrations.map((u) => (
                  <div
                    key={u.id}
                    className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#070B14] p-3.5 text-xs"
                  >
                    <div>
                      <p className="font-bold text-white">
                        {u.firstName} {u.lastName}
                      </p>
                      <p className="text-slate-400">{u.email}</p>
                    </div>
                    <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[10px] font-bold text-lime-300">
                      {u.role}
                    </span>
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
