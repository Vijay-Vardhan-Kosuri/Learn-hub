import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Star } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { ADMIN_SIDEBAR_LINKS } from '../../config/navigation';
import { api, getApiErrorMessage } from '../../services/api';
import { Course, CourseStatus } from '../../types';

export function AdminCoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const loadCourses = () => {
    setLoading(true);
    api
      .get('/admin/courses', { params: statusFilter ? { status: statusFilter } : {} })
      .then((res) => setCourses(res.data.data.courses))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadCourses();
  }, [statusFilter]);

  const handleStatusChange = async (id: string, status: CourseStatus) => {
    try {
      await api.patch(`/admin/courses/${id}/status`, { status });
      toast.success(`Course status updated to ${status}`);
      loadCourses();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const toggleFeatured = async (id: string, isFeatured: boolean) => {
    try {
      await api.patch(`/admin/courses/${id}/status`, { isFeatured: !isFeatured });
      toast.success('Featured status updated.');
      loadCourses();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <DashboardLayout
      title="Platform Courses"
      subtitle="Publish, unpublish, feature, or archive any course on LearnHub."
      links={ADMIN_SIDEBAR_LINKS}
    >
      <div className="mb-6 flex flex-wrap gap-2">
        {['', 'PUBLISHED', 'PENDING_APPROVAL', 'DRAFT', 'REJECTED', 'ARCHIVED'].map((st) => (
          <button
            key={st || 'ALL'}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
              statusFilter === st
                ? 'bg-lime-400 text-slate-950'
                : 'border border-slate-800 bg-[#0F172A] text-slate-300'
            }`}
          >
            {st || 'All Courses'}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-800 bg-[#0F172A]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-800 bg-slate-900/60 text-slate-400">
              <tr>
                <th className="px-5 py-3.5">Course</th>
                <th className="px-5 py-3.5">Instructor</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Featured</th>
                <th className="px-5 py-3.5">Lessons</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-slate-400">
                    Loading courses...
                  </td>
                </tr>
              ) : (
                courses.map((c) => (
                  <tr key={c.id}>
                    <td className="px-5 py-3.5">
                      <p className="font-bold text-white">{c.title}</p>
                      <p className="text-slate-400">{c.category?.name}</p>
                    </td>
                    <td className="px-5 py-3.5 text-slate-300">
                      {c.instructor?.firstName} {c.instructor?.lastName}
                    </td>
                    <td className="px-5 py-3.5">
                      <select
                        value={c.status}
                        onChange={(e) => handleStatusChange(c.id, e.target.value as CourseStatus)}
                        className="rounded-lg border border-slate-700 bg-[#070B14] px-2.5 py-1 text-xs font-bold text-lime-300"
                      >
                        <option value="DRAFT">DRAFT</option>
                        <option value="PENDING_APPROVAL">PENDING_APPROVAL</option>
                        <option value="PUBLISHED">PUBLISHED</option>
                        <option value="REJECTED">REJECTED</option>
                        <option value="ARCHIVED">ARCHIVED</option>
                      </select>
                    </td>
                    <td className="px-5 py-3.5">
                      <button
                        type="button"
                        onClick={() => toggleFeatured(c.id, Boolean(c.isFeatured))}
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                          c.isFeatured
                            ? 'bg-amber-400/20 text-amber-300'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        <Star className="h-3 w-3" />
                        {c.isFeatured ? 'Featured' : 'Standard'}
                      </button>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-slate-300">
                      {c.lessonsCount ?? 0}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}
