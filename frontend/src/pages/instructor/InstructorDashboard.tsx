import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  CheckCircle2,
  FileText,
  GraduationCap,
  PlusCircle,
  TrendingUp,
  Users,
} from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { INSTRUCTOR_SIDEBAR_LINKS } from '../../config/navigation';
import { api } from '../../services/api';

interface InstructorDashData {
  stats: {
    totalCourses: number;
    publishedCourses: number;
    draftCourses: number;
    pendingCourses: number;
    totalEnrolledStudents: number;
    totalEnrollments: number;
    totalLessons: number;
    averageQuizScore: number;
    completionRate: number;
  };
  courses: Array<{
    id: string;
    title: string;
    status: string;
    difficulty: string;
    category: string;
    enrollmentsCount: number;
    lessonsCount: number;
    quizzesCount: number;
  }>;
  recentActivity: Array<{
    id: string;
    studentName: string;
    studentEmail: string;
    courseTitle: string;
    progressPercent: number;
    status: string;
    enrolledAt: string;
  }>;
}

export function InstructorDashboard() {
  const [data, setData] = useState<InstructorDashData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/instructor/dashboard')
      .then((res) => setData(res.data.data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout
      title="Instructor Dashboard"
      subtitle="Manage your curriculum, track learners, and publish courses."
      links={INSTRUCTOR_SIDEBAR_LINKS}
    >
      {loading || !data ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-[#0F172A]" />
          ))}
        </div>
      ) : (
        <div className="space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-white">Teaching Overview</h2>
              <p className="text-xs text-slate-400">
                Real-time metrics across your authored courses
              </p>
            </div>
            <Link
              to="/instructor/courses/create"
              className="inline-flex items-center gap-2 rounded-xl bg-lime-400 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-lime-300"
            >
              <PlusCircle className="h-4 w-4" />
              Create New Course
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase text-slate-400">
                  Total Courses
                </span>
                <BookOpen className="h-5 w-5 text-lime-400" />
              </div>
              <p className="mt-3 text-3xl font-extrabold text-white">{data.stats.totalCourses}</p>
              <p className="mt-1 text-xs text-slate-400">
                {data.stats.publishedCourses} published • {data.stats.draftCourses} drafts
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase text-slate-400">
                  Enrolled Students
                </span>
                <Users className="h-5 w-5 text-sky-400" />
              </div>
              <p className="mt-3 text-3xl font-extrabold text-white">
                {data.stats.totalEnrolledStudents}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                {data.stats.totalEnrollments} total enrollments
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase text-slate-400">
                  Total Lessons
                </span>
                <FileText className="h-5 w-5 text-amber-300" />
              </div>
              <p className="mt-3 text-3xl font-extrabold text-white">{data.stats.totalLessons}</p>
              <p className="mt-1 text-xs text-slate-400">Structured video modules</p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase text-slate-400">
                  Avg Quiz / Completion
                </span>
                <TrendingUp className="h-5 w-5 text-emerald-400" />
              </div>
              <p className="mt-3 text-3xl font-extrabold text-white">
                {data.stats.averageQuizScore}%
              </p>
              <p className="mt-1 text-xs text-emerald-400">
                {data.stats.completionRate}% course completion rate
              </p>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-6 lg:col-span-7">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-white">Your Courses</h3>
                <Link to="/instructor/courses" className="text-xs font-semibold text-lime-400">
                  Manage all →
                </Link>
              </div>
              <div className="mt-4 space-y-3">
                {data.courses.map((c) => (
                  <div
                    key={c.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#070B14] p-4"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-white">{c.title}</span>
                        <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-lime-300">
                          {c.status}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-400">
                        {c.category} • {c.lessonsCount} lessons • {c.quizzesCount} quizzes •{' '}
                        {c.enrollmentsCount} students
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Link
                        to={`/instructor/courses/${c.id}/lessons`}
                        className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-lime-400"
                      >
                        Lessons
                      </Link>
                      <Link
                        to={`/instructor/courses/${c.id}/quizzes`}
                        className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-lime-400"
                      >
                        Quizzes
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-6 lg:col-span-5">
              <h3 className="flex items-center gap-2 text-base font-bold text-white">
                <GraduationCap className="h-5 w-5 text-lime-400" />
                Recent Student Enrollments
              </h3>
              <div className="mt-4 space-y-3">
                {data.recentActivity.length === 0 ? (
                  <p className="text-xs text-slate-400">No enrollments yet.</p>
                ) : (
                  data.recentActivity.map((act) => (
                    <div
                      key={act.id}
                      className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#070B14] p-3.5 text-xs"
                    >
                      <div>
                        <p className="font-bold text-white">{act.studentName}</p>
                        <p className="text-slate-400">{act.courseTitle}</p>
                      </div>
                      <div className="text-right">
                        <span className="inline-flex items-center gap-1 font-mono font-bold text-lime-400">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {act.progressPercent}%
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
