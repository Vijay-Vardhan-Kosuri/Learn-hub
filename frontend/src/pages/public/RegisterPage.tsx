import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { ArrowRight, Lock, Mail, User } from 'lucide-react';
import { Logo } from '../../components/Logo';
import { useAuth } from '../../context/AuthContext';
import { getApiErrorMessage } from '../../services/api';

interface RegisterFormValues {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export function RegisterPage() {
  const { register: registerUser, getDashboardPath } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterFormValues>();

  const password = watch('password');

  const onSubmit = async (values: RegisterFormValues) => {
    setSubmitting(true);
    try {
      const user = await registerUser({
        firstName: values.firstName,
        lastName: values.lastName,
        email: values.email,
        password: values.password,
      });
      toast.success('Student account created!');
      navigate(getDashboardPath(user.role), { replace: true });
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-[#070B14] px-4 py-12 text-slate-100">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-8 text-center">
          <Logo size="lg" />
          <h1 className="mt-6 text-2xl font-extrabold text-white">Create your Student account</h1>
          <p className="mt-2 text-sm text-slate-400">
            Start learning and earning verified certificates today.
          </p>
        </div>

        <div className="rounded-3xl border border-slate-800 bg-[#0F172A] p-8 shadow-2xl">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                  First Name
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <input
                    type="text"
                    {...register('firstName', { required: 'Required', minLength: 2 })}
                    placeholder="Alex"
                    className="w-full rounded-xl border border-slate-800 bg-[#070B14] py-2.5 pl-9 pr-3 text-sm text-white focus:border-lime-400 focus:outline-none"
                  />
                </div>
                {errors.firstName && (
                  <p className="mt-1 text-xs text-rose-400">{errors.firstName.message}</p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Last Name
                </label>
                <input
                  type="text"
                  {...register('lastName', { required: 'Required', minLength: 2 })}
                  placeholder="Rivera"
                  className="w-full rounded-xl border border-slate-800 bg-[#070B14] px-3 py-2.5 text-sm text-white focus:border-lime-400 focus:outline-none"
                />
                {errors.lastName && (
                  <p className="mt-1 text-xs text-rose-400">{errors.lastName.message}</p>
                )}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type="email"
                  {...register('email', { required: 'Email is required' })}
                  placeholder="alex@example.com"
                  className="w-full rounded-xl border border-slate-800 bg-[#070B14] py-2.5 pl-10 pr-4 text-sm text-white focus:border-lime-400 focus:outline-none"
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-xs text-rose-400">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type="password"
                  {...register('password', {
                    required: 'Password is required',
                    minLength: { value: 8, message: 'Minimum 8 characters' },
                  })}
                  placeholder="At least 8 characters"
                  className="w-full rounded-xl border border-slate-800 bg-[#070B14] py-2.5 pl-10 pr-4 text-sm text-white focus:border-lime-400 focus:outline-none"
                />
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-rose-400">{errors.password.message}</p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                Confirm Password
              </label>
              <input
                type="password"
                {...register('confirmPassword', {
                  required: 'Please confirm your password',
                  validate: (val) => val === password || 'Passwords do not match',
                })}
                placeholder="Repeat password"
                className="w-full rounded-xl border border-slate-800 bg-[#070B14] px-3.5 py-2.5 text-sm text-white focus:border-lime-400 focus:outline-none"
              />
              {errors.confirmPassword && (
                <p className="mt-1 text-xs text-rose-400">{errors.confirmPassword.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-lime-400 py-3 text-sm font-extrabold text-slate-950 transition hover:bg-lime-300 disabled:opacity-60"
            >
              {submitting ? 'Creating account...' : 'Create Student Account'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-6 space-y-2 border-t border-slate-800 pt-5 text-center text-xs text-slate-400">
            <p>
              Want to teach on LearnHub?{' '}
              <Link to="/apply-instructor" className="font-bold text-sky-400 hover:text-sky-300">
                Submit Instructor Application
              </Link>
            </p>
            <p>
              Already registered?{' '}
              <Link to="/login" className="font-bold text-lime-400 hover:text-lime-300">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
