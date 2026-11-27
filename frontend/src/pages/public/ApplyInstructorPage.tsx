import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { CheckCircle2 } from 'lucide-react';
import { Navbar } from '../../components/Navbar';
import { Footer } from '../../components/Footer';
import { api, getApiErrorMessage } from '../../services/api';

interface ApplyValues {
  fullName: string;
  email: string;
  expertise: string;
  bio: string;
  portfolioUrl?: string;
}

export function ApplyInstructorPage() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<ApplyValues>();

  const onSubmit = async (values: ApplyValues) => {
    setLoading(true);
    try {
      await api.post('/auth/instructor-apply', values);
      setSubmitted(true);
      toast.success('Application submitted for Admin review!');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070B14] text-slate-100">
      <Navbar />
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <div className="rounded-3xl border border-slate-800 bg-[#0F172A] p-8 shadow-2xl">
          {submitted ? (
            <div className="py-8 text-center">
              <CheckCircle2 className="mx-auto h-14 w-14 text-lime-400" />
              <h1 className="mt-4 text-2xl font-extrabold text-white">Application Received</h1>
              <p className="mt-2 text-sm text-slate-400">
                An administrator will review your instructor application shortly. Once approved, you
                can create and publish courses on LearnHub.
              </p>
              <Link
                to="/"
                className="mt-6 inline-block rounded-xl bg-lime-400 px-6 py-2.5 text-sm font-bold text-slate-950"
              >
                Return Home
              </Link>
            </div>
          ) : (
            <>
              <p className="text-xs font-bold uppercase tracking-widest text-lime-400">
                Teach on LearnHub
              </p>
              <h1 className="mt-2 text-2xl font-extrabold text-white">Instructor Application</h1>
              <p className="mt-2 text-sm text-slate-400">
                Instructor accounts require administrator approval to preserve curriculum quality.
              </p>

              <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-400">
                    Full Name
                  </label>
                  <input
                    type="text"
                    {...register('fullName', { required: 'Full name is required' })}
                    className="w-full rounded-xl border border-slate-800 bg-[#070B14] px-3.5 py-2.5 text-sm text-white focus:border-lime-400 focus:outline-none"
                  />
                  {errors.fullName && (
                    <p className="mt-1 text-xs text-rose-400">{errors.fullName.message}</p>
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-400">
                    Email Address
                  </label>
                  <input
                    type="email"
                    {...register('email', { required: 'Email is required' })}
                    className="w-full rounded-xl border border-slate-800 bg-[#070B14] px-3.5 py-2.5 text-sm text-white focus:border-lime-400 focus:outline-none"
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs text-rose-400">{errors.email.message}</p>
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-400">
                    Primary Area of Expertise
                  </label>
                  <input
                    type="text"
                    {...register('expertise', { required: 'Expertise is required' })}
                    placeholder="e.g. Cloud Architecture, Kubernetes, TypeScript"
                    className="w-full rounded-xl border border-slate-800 bg-[#070B14] px-3.5 py-2.5 text-sm text-white focus:border-lime-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-400">
                    Teaching Background &amp; Bio
                  </label>
                  <textarea
                    rows={4}
                    {...register('bio', {
                      required: 'Bio is required',
                      minLength: { value: 20, message: 'At least 20 characters required' },
                    })}
                    className="w-full rounded-xl border border-slate-800 bg-[#070B14] px-3.5 py-2.5 text-sm text-white focus:border-lime-400 focus:outline-none"
                  />
                  {errors.bio && (
                    <p className="mt-1 text-xs text-rose-400">{errors.bio.message}</p>
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-400">
                    Portfolio / GitHub / LinkedIn URL (Optional)
                  </label>
                  <input
                    type="url"
                    {...register('portfolioUrl')}
                    placeholder="https://github.com/username"
                    className="w-full rounded-xl border border-slate-800 bg-[#070B14] px-3.5 py-2.5 text-sm text-white focus:border-lime-400 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-xl bg-lime-400 py-3 text-sm font-extrabold text-slate-950 hover:bg-lime-300 disabled:opacity-60"
                >
                  {loading ? 'Submitting...' : 'Submit Application'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}
