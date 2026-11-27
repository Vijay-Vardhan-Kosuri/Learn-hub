import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Award, CheckCircle2, Search, ShieldCheck, XCircle } from 'lucide-react';
import { Navbar } from '../../components/Navbar';
import { Footer } from '../../components/Footer';
import { api } from '../../services/api';

interface VerifiedCertificate {
  certificateCode: string;
  studentName: string;
  courseTitle: string;
  instructorName: string;
  completionPercentage: number;
  issuedAt: string;
  course?: {
    difficulty: string;
    category?: { name: string };
  };
}

export function VerifyCertificatePage() {
  const { code } = useParams();
  const navigate = useNavigate();
  const [inputCode, setInputCode] = useState(code || '');
  const [certificate, setCertificate] = useState<VerifiedCertificate | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const performVerify = async (targetCode: string) => {
    if (!targetCode.trim()) return;
    setLoading(true);
    setError('');
    setCertificate(null);
    try {
      const res = await api.get(`/public/certificates/verify/${encodeURIComponent(targetCode.trim())}`);
      setCertificate(res.data.data.certificate);
    } catch {
      setError('Certificate ID not found or invalid.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (code) {
      setInputCode(code);
      performVerify(code);
    }
  }, [code]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputCode.trim()) return;
    navigate(`/verify/${encodeURIComponent(inputCode.trim().toUpperCase())}`);
  };

  return (
    <div className="min-h-screen bg-[#070B14] text-slate-100">
      <Navbar />
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-lime-400/15 text-lime-400">
            <ShieldCheck className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-3xl font-extrabold text-white">Verify a LearnHub Certificate</h1>
          <p className="mt-2 text-sm text-slate-400">
            Enter a Certificate ID (e.g., <span className="font-mono text-lime-400">LH-2026-DEMO01</span>)
            to validate authenticity.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 flex gap-3">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={inputCode}
              onChange={(e) => setInputCode(e.target.value)}
              placeholder="Enter Certificate ID (e.g. LH-2026-DEMO01)"
              className="w-full rounded-xl border border-slate-800 bg-[#0F172A] py-3 pl-10 pr-4 font-mono text-sm uppercase text-white focus:border-lime-400 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-lime-400 px-6 py-3 text-sm font-extrabold text-slate-950 hover:bg-lime-300"
          >
            {loading ? 'Checking...' : 'Verify'}
          </button>
        </form>

        {error && (
          <div className="mt-8 flex items-center gap-3 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-5 text-sm text-rose-300">
            <XCircle className="h-5 w-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {certificate && (
          <div className="mt-8 rounded-3xl border border-lime-400/40 bg-[#0F172A] p-8 shadow-2xl">
            <div className="flex items-center gap-2 text-sm font-bold text-lime-400">
              <CheckCircle2 className="h-5 w-5" />
              VERIFIED AUTHENTIC CREDENTIAL
            </div>
            <div className="mt-6 flex items-start justify-between gap-4 border-b border-slate-800 pb-6">
              <div>
                <p className="text-xs uppercase tracking-wider text-slate-400">Awarded To</p>
                <h2 className="mt-1 text-2xl font-extrabold text-white">
                  {certificate.studentName}
                </h2>
              </div>
              <Award className="h-10 w-10 text-amber-300" />
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs text-slate-400">Course Completed</p>
                <p className="mt-1 text-sm font-bold text-white">{certificate.courseTitle}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Instructor</p>
                <p className="mt-1 text-sm font-bold text-white">{certificate.instructorName}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Certificate ID</p>
                <p className="mt-1 font-mono text-sm font-bold text-lime-400">
                  {certificate.certificateCode}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Issue Date</p>
                <p className="mt-1 text-sm font-bold text-white">
                  {new Date(certificate.issuedAt).toLocaleDateString()}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
