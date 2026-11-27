import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { CheckCircle2, XCircle } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { ADMIN_SIDEBAR_LINKS } from '../../config/navigation';
import { api, getApiErrorMessage } from '../../services/api';
import { Course } from '../../types';

export function AdminApprovalsPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [reasons, setReasons] = useState<Record<string, string>>({});

  const loadPending = () => {
    setLoading(true);
    api
      .get('/admin/courses/pending')
      .then((res) => setCourses(res.data.data.courses))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadPending();
  }, []);

  const handleApprove = async (id: string) => {
    try {
      await api.patch(`/admin/courses/${id}/approve`);
      toast.success('Course approved and published!');
      loadPending();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleReject = async (id: string) => {
    const reason = reasons[id] || '';
    if (reason.trim().length < 5) {
      toast.error('Please enter a rejection reason (at least 5 characters).');
      return;
    }
    try {
      await api.patch(`/admin/courses/${id}/reject`, { reason });
      toast.success('Course returned to instructor with feedback.');
      loadPending();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <DashboardLayout
      title="Course Approval Queue"
      subtitle="Inspect submitted courses before publishing them to students."
      links={ADMIN_SIDEBAR_LINKS}
    >
      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl bg-[#0F172A]" />
      ) : courses.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-12 text-center">
          <CheckCircle2 className="mx-auto h-12 w-12 text-lime-400" />
          <h3 className="mt-4 text-lg font-bold text-white">All caught up!</h3>
          <p className="mt-1 text-sm text-slate-400">
            There are no courses waiting for administrator approval.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {courses.map((course) => (
            <div
              key={course.id}
              className="rounded-2xl border border-amber-400/30 bg-[#0F172A] p-6 space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <span className="rounded-full bg-amber-400/15 px-3 py-1 text-[11px] font-bold text-amber-300">
                    PENDING APPROVAL
                  </span>
                  <h2 className="mt-2 text-xl font-bold text-white">{course.title}</h2>
                  <p className="mt-1 text-xs text-slate-400">
                    Instructor: {course.instructor?.firstName} {course.instructor?.lastName} (
                    {course.instructor?.email}) • Category: {course.category?.name}
                  </p>
                  <p className="mt-3 text-sm text-slate-300">{course.description}</p>
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-[#070B14] p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Curriculum Summary
                </p>
                <div className="mt-2 space-y-2 text-xs text-slate-300">
                  {course.sections?.map((sec) => (
                    <div key={sec.id}>
                      <span className="font-semibold text-white">{sec.title}:</span>{' '}
                      {sec.lessons.length} lesson(s)
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-3 border-t border-slate-800 pt-4 sm:flex-row sm:items-center">
                <button
                  type="button"
                  onClick={() => handleApprove(course.id)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-lime-400 px-5 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-lime-300"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Approve &amp; Publish
                </button>

                <div className="flex flex-1 gap-2">
                  <input
                    type="text"
                    value={reasons[course.id] || ''}
                    onChange={(e) =>
                      setReasons((prev) => ({ ...prev, [course.id]: e.target.value }))
                    }
                    placeholder="Rejection reason if revisions are needed..."
                    className="flex-1 rounded-xl border border-slate-800 bg-[#070B14] px-3 py-2 text-xs text-white"
                  />
                  <button
                    type="button"
                    onClick={() => handleReject(course.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-xs font-bold text-rose-300 hover:bg-rose-500/20"
                  >
                    <XCircle className="h-4 w-4" />
                    Reject
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
