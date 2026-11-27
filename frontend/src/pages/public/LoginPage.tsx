import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Lock, Mail, ArrowRight } from 'lucide-react';
import { Logo } from '../../components/Logo';
import { useAuth } from '../../context/AuthContext';
import { getApiErrorMessage } from '../../services/api';

interface LoginFormValues {
  email: string;
  password: string;
}

export function LoginPage() {
  const { login, getDashboardPath } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormValues>();

  const onSubmit = async (values: LoginFormValues) => {
    setSubmitting(true);
    try {
      const user = await login(values.email, values.password);
      toast.success(`Welcome back, ${user.firstName}!`);
      navigate(getDashboardPath(user.role), { replace: true });
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Invalid credentials'));
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (email: string, password: string) => {
    setValue('email', email);
    setValue('password', password);
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-[#070B14] px-4 py-12 text-slate-100">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-8 text-center">
          <Logo size="lg" />
          <h1 className="mt-6 text-2xl font-extrabold text-white">Sign in to LearnHub</h1>
          <p className="mt-2 text-sm text-slate-400">
            Access your courses, assessments, and role dashboard.
          </p>
        </div>

        <div className="rounded-3xl border border-slate-800 bg-[#0F172A] p-8 shadow-2xl">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type="email"
                  {...register('email', { required: 'Email is required' })}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-slate-800 bg-[#070B14] py-3 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:border-lime-400 focus:outline-none"
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-xs text-rose-400">{errors.email.message}</p>
              )}
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-lime-400 hover:text-lime-300"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type="password"
                  {...register('password', { required: 'Password is required' })}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-800 bg-[#070B14] py-3 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:border-lime-400 focus:outline-none"
                />
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-rose-400">{errors.password.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-lime-400 py-3 text-sm font-extrabold text-slate-950 shadow-lg shadow-lime-500/20 transition hover:bg-lime-300 disabled:opacity-60"
            >
              {submitting ? 'Signing in...' : 'Sign In'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {/* Seeded Role Quick-Fill for Demonstration */}
          <div className="mt-6 border-t border-slate-800 pt-5">
            <p className="mb-2.5 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Seeded Demo Accounts
            </p>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => fillDemo('alex@learnhub.io', 'Student@123')}
                className="rounded-lg border border-slate-800 bg-[#070B14] py-2 text-xs font-semibold text-lime-300 hover:border-lime-400/50"
              >
                Student
              </button>
              <button
                type="button"
                onClick={() => fillDemo('elena@learnhub.io', 'Instructor@123')}
                className="rounded-lg border border-slate-800 bg-[#070B14] py-2 text-xs font-semibold text-sky-300 hover:border-sky-400/50"
              >
                Instructor
              </button>
              <button
                type="button"
                onClick={() => fillDemo('admin@learnhub.io', 'Admin@12345')}
                className="rounded-lg border border-slate-800 bg-[#070B14] py-2 text-xs font-semibold text-amber-300 hover:border-amber-400/50"
              >
                Admin
              </button>
            </div>
          </div>

          <p className="mt-6 text-center text-xs text-slate-400">
            New to LearnHub?{' '}
            <Link to="/register" className="font-bold text-lime-400 hover:text-lime-300">
              Create a Student account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
