import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PlayCircle, Award } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { STUDENT_SIDEBAR_LINKS } from '../../config/navigation';
import { api } from '../../services/api';
import { Course } from '../../types';

interface EnrollmentItem {
  id: string;
  status: string;
  progressPercent: number;
  completedLessonsCount: number;
  totalLessonsCount: number;
  course: Course;
}

export function MyCoursesPage() {
  const [enrollments, setEnrollments] = useState<EnrollmentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'ALL' | 'ACTIVE' | 'COMPLETED'>('ALL');

  useEffect(() => {
    api
      .get('/student/courses')
      .then((res) => setEnrollments(res.data.data.enrollments))
      .finally(() => setLoading(false));
  }, []);

  const filtered = enrollments.filter((e) => (filter === 'ALL' ? true : e.status === filter));

  return (
    <DashboardLayout
      title="My Enrolled Courses"
      subtitle="Pick up right where you left off."
      links={STUDENT_SIDEBAR_LINKS}
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex gap-2">
          {(['ALL', 'ACTIVE', 'COMPLETED'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                filter === tab
                  ? 'bg-lime-400 text-slate-950'
                  : 'border border-slate-800 bg-[#0F172A] text-slate-300 hover:border-slate-600'
              }`}
            >
              {tab === 'ALL' ? 'All Courses' : tab === 'ACTIVE' ? 'In Progress' : 'Completed'}
            </button>
          ))}
        </div>

        <Link
          to="/courses"
          className="rounded-xl border border-lime-400/40 bg-lime-400/10 px-4 py-2 text-xs font-bold text-lime-300 hover:bg-lime-400 hover:text-slate-950"
        >
          + Discover More Courses
        </Link>
      </div>

      {loading ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-72 animate-pulse rounded-2xl bg-[#0F172A]" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-12 text-center">
          <p className="text-base font-bold text-white">No courses found in this view</p>
          <Link
            to="/courses"
            className="mt-4 inline-block rounded-xl bg-lime-400 px-5 py-2.5 text-xs font-bold text-slate-950"
          >
            Browse Courses
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((enr) => (
            <div
              key={enr.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-slate-800 bg-[#0F172A]"
            >
              <img
                src={enr.course.thumbnailUrl || '/uploads/thumbnails/cloud-k8s.svg'}
                alt={enr.course.title}
                className="aspect-video w-full object-cover"
              />
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-lime-400">{enr.course.category?.name}</span>
                  {enr.status === 'COMPLETED' && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
                      <Award className="h-3 w-3" /> Completed
                    </span>
                  )}
                </div>
                <h3 className="mt-2 text-lg font-bold text-white">{enr.course.title}</h3>
                <p className="mt-1 text-xs text-slate-400">
                  Instructor: {enr.course.instructor?.firstName} {enr.course.instructor?.lastName}
                </p>

                <div className="mt-4">
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>
                      {enr.completedLessonsCount}/{enr.totalLessonsCount} lessons
                    </span>
                    <span className="font-bold text-white">{enr.progressPercent}%</span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-lime-400"
                      style={{ width: `${enr.progressPercent}%` }}
                    />
                  </div>
                </div>

                <Link
                  to={`/student/learn/${enr.course.id}`}
                  className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl bg-lime-400 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-lime-300"
                >
                  <PlayCircle className="h-4 w-4" />
                  {enr.status === 'COMPLETED' ? 'Review Course' : 'Continue Learning'}
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
