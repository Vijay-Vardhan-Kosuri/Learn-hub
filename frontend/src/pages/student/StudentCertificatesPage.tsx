import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, Download, ExternalLink } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { STUDENT_SIDEBAR_LINKS } from '../../config/navigation';
import { api } from '../../services/api';
import { Certificate } from '../../types';

export function StudentCertificatesPage() {
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/student/certificates')
      .then((res) => setCertificates(res.data.data.certificates))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout
      title="Earned Certificates"
      subtitle="Download verified PDF credentials for completed courses."
      links={STUDENT_SIDEBAR_LINKS}
    >
      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl bg-[#0F172A]" />
      ) : certificates.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-12 text-center">
          <Award className="mx-auto h-12 w-12 text-slate-600" />
          <h3 className="mt-4 text-lg font-bold text-white">No certificates earned yet</h3>
          <p className="mt-2 text-sm text-slate-400">
            Complete all mandatory lessons and pass required assessments in an enrolled course to
            unlock your official LearnHub certificate.
          </p>
          <Link
            to="/student/my-courses"
            className="mt-6 inline-block rounded-xl bg-lime-400 px-5 py-2.5 text-xs font-extrabold text-slate-950"
          >
            Go to My Courses
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {certificates.map((cert) => (
            <div
              key={cert.id}
              className="relative overflow-hidden rounded-3xl border border-lime-400/30 bg-gradient-to-br from-[#0F172A] to-[#0B1120] p-6 shadow-xl"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="rounded-full bg-lime-400/15 px-3 py-1 text-[11px] font-bold text-lime-300">
                    VERIFIED CREDENTIAL
                  </span>
                  <h3 className="mt-3 text-xl font-extrabold text-white">{cert.courseTitle}</h3>
                  <p className="mt-1 text-xs text-slate-400">Instructor: {cert.instructorName}</p>
                </div>
                <Award className="h-10 w-10 shrink-0 text-amber-300" />
              </div>

              <div className="mt-6 grid grid-cols-2 gap-4 border-y border-slate-800 py-4 text-xs">
                <div>
                  <p className="text-slate-400">Certificate ID</p>
                  <p className="mt-1 font-mono font-bold text-lime-400">{cert.certificateCode}</p>
                </div>
                <div>
                  <p className="text-slate-400">Issued Date</p>
                  <p className="mt-1 font-semibold text-white">
                    {new Date(cert.issuedAt).toLocaleDateString()}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-3">
                <a
                  href={`/api/student/certificates/${cert.id}/pdf`}
                  className="inline-flex items-center gap-2 rounded-xl bg-lime-400 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-lime-300"
                >
                  <Download className="h-4 w-4" />
                  Download PDF
                </a>
                <Link
                  to={`/verify/${cert.certificateCode}`}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-xs font-bold text-white hover:border-lime-400/40"
                >
                  <ExternalLink className="h-4 w-4" />
                  Verify Public Link
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
