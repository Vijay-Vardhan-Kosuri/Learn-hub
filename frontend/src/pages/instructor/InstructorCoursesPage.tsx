import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Edit,
  FileQuestion,
  Layers,
  PlusCircle,
  Send,
  Trash2,
  AlertTriangle,
} from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { INSTRUCTOR_SIDEBAR_LINKS } from '../../config/navigation';
import { api, getApiErrorMessage } from '../../services/api';
import { Course } from '../../types';

const statusBadge: Record<string, string> = {
  DRAFT: 'bg-slate-700/60 text-slate-200',
  PENDING_APPROVAL: 'bg-amber-400/15 text-amber-300 border border-amber-400/30',
  PUBLISHED: 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30',
  REJECTED: 'bg-rose-500/15 text-rose-300 border border-rose-500/30',
  ARCHIVED: 'bg-slate-800 text-slate-400',
};

export function InstructorCoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  const loadCourses = () => {
    setLoading(true);
    api
      .get('/instructor/courses')
      .then((res) => setCourses(res.data.data.courses))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadCourses();
  }, []);

  const handleSubmitApproval = async (courseId: string) => {
    try {
      await api.post(`/instructor/courses/${courseId}/submit-approval`);
      toast.success('Course submitted for admin approval!');
      loadCourses();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleDelete = async (courseId: string) => {
    if (!window.confirm('Are you sure you want to delete this course?')) return;
    try {
      await api.delete(`/instructor/courses/${courseId}`);
      toast.success('Course deleted.');
      loadCourses();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <DashboardLayout
      title="My Courses"
      subtitle="Create, structure, and submit courses for publication."
      links={INSTRUCTOR_SIDEBAR_LINKS}
    >
      <div className="mb-6 flex items-center justify-between">
        <p className="text-sm text-slate-400">{courses.length} course(s) authored</p>
        <Link
          to="/instructor/courses/create"
          className="inline-flex items-center gap-2 rounded-xl bg-lime-400 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-lime-300"
        >
          <PlusCircle className="h-4 w-4" />
          Create Course
        </Link>
      </div>

      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl bg-[#0F172A]" />
      ) : courses.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-12 text-center">
          <p className="text-base font-bold text-white">You haven't created any courses yet</p>
          <Link
            to="/instructor/courses/create"
            className="mt-4 inline-block rounded-xl bg-lime-400 px-5 py-2.5 text-xs font-extrabold text-slate-950"
          >
            Create Your First Course
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {courses.map((course) => (
            <div
              key={course.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-800 bg-[#0F172A] p-5 lg:flex-row lg:items-center"
            >
              <div className="flex items-start gap-4">
                <img
                  src={course.thumbnailUrl || '/uploads/thumbnails/cloud-k8s.svg'}
                  alt={course.title}
                  className="hidden h-20 w-32 shrink-0 rounded-xl object-cover sm:block"
                />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                        statusBadge[course.status || 'DRAFT']
                      }`}
                    >
                      {course.status}
                    </span>
                    <span className="text-xs text-lime-400">{course.category?.name}</span>
                  </div>
                  <h3 className="mt-1.5 text-base font-bold text-white">{course.title}</h3>
                  <p className="mt-1 text-xs text-slate-400">
                    {course.lessonsCount ?? 0} lessons • {course.quizzesCount ?? 0} quizzes •{' '}
                    {course.enrollmentsCount ?? 0} students
                  </p>
                  {course.status === 'REJECTED' && course.rejectionReason && (
                    <div className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-rose-500/10 px-2.5 py-1 text-xs text-rose-300">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      Admin Feedback: {course.rejectionReason}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Link
                  to={`/instructor/courses/${course.id}/edit`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:border-lime-400"
                >
                  <Edit className="h-3.5 w-3.5" />
                  Edit
                </Link>
                <Link
                  to={`/instructor/courses/${course.id}/lessons`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:border-lime-400"
                >
                  <Layers className="h-3.5 w-3.5" />
                  Sections &amp; Lessons
                </Link>
                <Link
                  to={`/instructor/courses/${course.id}/quizzes`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:border-lime-400"
                >
                  <FileQuestion className="h-3.5 w-3.5" />
                  Quizzes
                </Link>
                {(course.status === 'DRAFT' || course.status === 'REJECTED') && (
                  <button
                    type="button"
                    onClick={() => handleSubmitApproval(course.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-lime-400 px-3.5 py-2 text-xs font-extrabold text-slate-950 hover:bg-lime-300"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Submit for Approval
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleDelete(course.id)}
                  className="rounded-xl border border-rose-500/30 p-2 text-rose-400 hover:bg-rose-500/10"
                  title="Delete course"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
