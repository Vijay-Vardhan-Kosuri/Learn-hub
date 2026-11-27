import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Check, X } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { ADMIN_SIDEBAR_LINKS } from '../../config/navigation';
import { api, getApiErrorMessage } from '../../services/api';

interface InstructorRow {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  headline?: string | null;
  isActive: boolean;
  counts?: { coursesInstructed: number };
}

interface ApplicationRow {
  id: string;
  fullName: string;
  email: string;
  expertise: string;
  bio: string;
  portfolioUrl?: string | null;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  createdAt: string;
}

export function AdminInstructorsPage() {
  const [instructors, setInstructors] = useState<InstructorRow[]>([]);
  const [applications, setApplications] = useState<ApplicationRow[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = () => {
    Promise.all([
      api.get('/admin/users', { params: { role: 'INSTRUCTOR' } }),
      api.get('/admin/instructor-applications'),
    ])
      .then(([uRes, aRes]) => {
        setInstructors(uRes.data.data.users);
        setApplications(aRes.data.data.applications);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleReview = async (id: string, action: 'APPROVE' | 'REJECT') => {
    try {
      await api.patch(`/admin/instructor-applications/${id}`, { action });
      toast.success(`Application ${action.toLowerCase()}d.`);
      loadData();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <DashboardLayout
      title="Instructors & Applications"
      subtitle="Manage platform educators and review incoming instructor applications."
      links={ADMIN_SIDEBAR_LINKS}
    >
      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl bg-[#0F172A]" />
      ) : (
        <div className="space-y-8">
          <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-6">
            <h2 className="text-base font-bold text-white">Instructor Applications</h2>
            <div className="mt-4 space-y-3">
              {applications.length === 0 ? (
                <p className="text-xs text-slate-400">No instructor applications submitted yet.</p>
              ) : (
                applications.map((app) => (
                  <div
                    key={app.id}
                    className="flex flex-col justify-between gap-4 rounded-xl border border-slate-800 bg-[#070B14] p-4 sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-bold text-white">{app.fullName}</p>
                        <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-lime-300">
                          {app.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400">
                        {app.email} • {app.expertise}
                      </p>
                      <p className="mt-2 text-xs text-slate-300">{app.bio}</p>
                    </div>
                    {app.status === 'PENDING' && (
                      <div className="flex shrink-0 gap-2">
                        <button
                          type="button"
                          onClick={() => handleReview(app.id, 'APPROVE')}
                          className="inline-flex items-center gap-1 rounded-xl bg-lime-400 px-3.5 py-2 text-xs font-extrabold text-slate-950"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => handleReview(app.id, 'REJECT')}
                          className="inline-flex items-center gap-1 rounded-xl border border-rose-500/40 px-3.5 py-2 text-xs font-bold text-rose-300"
                        >
                          <X className="h-3.5 w-3.5" />
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-6">
            <h2 className="text-base font-bold text-white">Active Instructors</h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {instructors.map((inst) => (
                <div
                  key={inst.id}
                  className="rounded-xl border border-slate-800 bg-[#070B14] p-4"
                >
                  <p className="text-sm font-bold text-white">
                    {inst.firstName} {inst.lastName}
                  </p>
                  <p className="text-xs text-lime-400">{inst.headline || 'Instructor'}</p>
                  <p className="mt-1 text-xs text-slate-400">{inst.email}</p>
                  <p className="mt-3 text-xs font-semibold text-slate-300">
                    Courses authored: {inst.counts?.coursesInstructed ?? 0}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
