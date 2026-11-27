import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Cloud,
  Code2,
  Cpu,
  Globe,
  Layers,
  Play,
  ShieldCheck,
  Sparkles,
  Terminal,
  TrendingUp,
  Users,
} from 'lucide-react';
import { Navbar } from '../../components/Navbar';
import { Footer } from '../../components/Footer';
import { CourseCard } from '../../components/CourseCard';
import { api } from '../../services/api';
import { Category, Course } from '../../types';

const categoryIconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Globe,
  BarChart3,
  Code2,
  Cloud,
  ShieldCheck,
  Cpu,
  BookOpen,
};

export function LandingPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [featuredCourses, setFeaturedCourses] = useState<Course[]>([]);
  const [stats, setStats] = useState({
    totalCourses: 0,
    totalStudents: 0,
    totalInstructors: 0,
    totalCertificates: 0,
  });

  useEffect(() => {
    Promise.all([
      api.get('/public/categories').catch(() => null),
      api.get('/public/courses?featured=true&limit=6').catch(() => null),
      api.get('/public/summary').catch(() => null),
    ]).then(([catRes, courseRes, statsRes]) => {
      if (catRes) setCategories(catRes.data.data.categories);
      if (courseRes) setFeaturedCourses(courseRes.data.data.courses);
      if (statsRes) setStats(statsRes.data.data.stats);
    });
  }, []);

  const whyItems = [
    {
      icon: Users,
      title: 'Expert Instructors',
      desc: 'Learn directly from practicing principal engineers, cloud architects, and security leads.',
    },
    {
      icon: Layers,
      title: 'Structured Learning',
      desc: 'Step-by-step modules, ordered video lessons, and downloadable resources built for retention.',
    },
    {
      icon: CheckCircle2,
      title: 'Interactive Quizzes',
      desc: 'Validate real comprehension with timed multiple-choice and true/false assessments.',
    },
    {
      icon: TrendingUp,
      title: 'Progress Tracking',
      desc: 'Resume videos from your exact timestamp with dynamic course completion analytics.',
    },
    {
      icon: Award,
      title: 'Verified Certificates',
      desc: 'Earn tamper-evident PDF certificates backed by unique public verification IDs.',
    },
  ];

  const steps = [
    { step: '01', title: 'Discover a course', desc: 'Filter curated technical tracks by domain and difficulty.' },
    { step: '02', title: 'Enroll', desc: 'Join instantly from your student account with one click.' },
    { step: '03', title: 'Watch lessons', desc: 'Stream HD lessons with automatic timestamp resume.' },
    { step: '04', title: 'Complete assessments', desc: 'Pass backend-graded quizzes to prove mastery.' },
    { step: '05', title: 'Earn certificates', desc: 'Download your official PDF credential automatically.' },
  ];

  const testimonials = [
    {
      name: 'Daniel Okafor',
      role: 'Platform Engineer @ CloudScale',
      quote:
        'LearnHub took me from basic containers to designing production Kubernetes rollouts. The structured assessments kept me accountable.',
    },
    {
      name: 'Mei-Ling Zhou',
      role: 'Senior Backend Developer',
      quote:
        'Having video resume, quiz attempt feedback, and verifiable certificates in one fast workspace makes LearnHub feel like a true engineering academy.',
    },
    {
      name: 'Carlos Mendoza',
      role: 'AppSec Analyst',
      quote:
        'The Zero-Trust AppSec modules focus on real backend authorization patterns rather than textbook fluff. Worth every minute.',
    },
  ];

  return (
    <div className="min-h-screen bg-[#070B14] text-slate-100">
      <Navbar />

      {/* 2. Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-800/80">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(132,204,22,0.16),_transparent_55%),radial-gradient(ellipse_at_bottom_left,_rgba(56,189,248,0.12),_transparent_50%)]" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-28">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-lime-400/30 bg-lime-400/10 px-3.5 py-1.5 text-xs font-bold text-lime-300">
              <Sparkles className="h-3.5 w-3.5" />
              Next-Generation Technical Learning Platform
            </div>

            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Learn Skills.{' '}
              <span className="bg-gradient-to-r from-lime-300 via-lime-400 to-emerald-400 bg-clip-text text-transparent">
                Build Your Future.
              </span>
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Master cloud infrastructure, full-stack engineering, cybersecurity, and AI through
              instructor-led video lessons, graded assessments, real-time progress tracking, and
              verifiable industry certificates.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link
                to="/courses"
                className="inline-flex items-center gap-2 rounded-xl bg-lime-400 px-6 py-3.5 text-sm font-extrabold text-slate-950 shadow-xl shadow-lime-500/20 transition hover:bg-lime-300"
              >
                Explore Courses
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/80 px-6 py-3.5 text-sm font-bold text-white transition hover:border-lime-400/50 hover:bg-slate-800"
              >
                <Play className="h-4 w-4 text-lime-400" />
                Start Learning
              </Link>
            </div>

            {/* Live DB Platform Metrics */}
            <div className="mt-12 grid grid-cols-2 gap-6 border-t border-slate-800/80 pt-8 sm:grid-cols-4">
              <div>
                <p className="text-2xl font-extrabold text-white">{stats.totalCourses || 4}+</p>
                <p className="text-xs text-slate-400">Published Courses</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-lime-400">{stats.totalStudents || 2}+</p>
                <p className="text-xs text-slate-400">Active Learners</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-white">{stats.totalInstructors || 2}+</p>
                <p className="text-xs text-slate-400">Expert Instructors</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-amber-300">
                  {stats.totalCertificates || 1}+
                </p>
                <p className="text-xs text-slate-400">Verified Certificates</p>
              </div>
            </div>
          </div>

          {/* Interactive SaaS Hero Visual */}
          <div className="lg:col-span-5">
            <div className="relative rounded-3xl border border-slate-800 bg-[#0F172A]/90 p-6 shadow-2xl shadow-black/50">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-rose-500" />
                  <span className="h-3 w-3 rounded-full bg-amber-400" />
                  <span className="h-3 w-3 rounded-full bg-lime-400" />
                </div>
                <span className="rounded-full bg-lime-400/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-lime-300">
                  LIVE WORKSPACE
                </span>
              </div>

              <div className="mt-5 space-y-4">
                <div className="rounded-2xl border border-slate-800 bg-[#070B14] p-4">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 text-xs font-semibold text-lime-400">
                      <Terminal className="h-4 w-4" />
                      Kubernetes Production Mastery
                    </span>
                    <span className="font-mono text-xs text-amber-300">85% Complete</span>
                  </div>
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-800">
                    <div className="h-full w-[85%] rounded-full bg-gradient-to-r from-lime-400 to-emerald-400" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-slate-800 bg-[#070B14] p-4">
                    <p className="text-xs text-slate-400">Quiz Score</p>
                    <p className="mt-1 text-2xl font-extrabold text-lime-400">96%</p>
                    <p className="mt-1 text-[11px] text-emerald-400">Passed Assessment</p>
                  </div>
                  <div className="rounded-2xl border border-slate-800 bg-[#070B14] p-4">
                    <p className="text-xs text-slate-400">Credential</p>
                    <p className="mt-1 text-sm font-bold text-white">LH-2026-DEMO01</p>
                    <p className="mt-1 text-[11px] text-amber-300">Verified PDF Ready</p>
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-2xl border border-lime-400/20 bg-lime-400/5 px-4 py-3">
                  <div className="flex items-center gap-3">
                    <Award className="h-6 w-6 text-lime-400" />
                    <div>
                      <p className="text-xs font-bold text-white">Role-Based Academy</p>
                      <p className="text-[11px] text-slate-400">Student • Instructor • Admin</p>
                    </div>
                  </div>
                  <Link
                    to="/verify"
                    className="text-xs font-bold text-lime-400 hover:text-lime-300"
                  >
                    Verify ID →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Popular Categories */}
      <section id="categories" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-lime-400">
              Specialized Domains
            </p>
            <h2 className="mt-2 text-3xl font-extrabold text-white">Popular Categories</h2>
          </div>
          <Link
            to="/courses"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-lime-400 hover:text-lime-300"
          >
            Browse all categories
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => {
            const Icon = categoryIconMap[cat.icon] || BookOpen;
            return (
              <Link
                key={cat.id}
                to={`/courses?category=${cat.slug}`}
                className="group rounded-2xl border border-slate-800 bg-[#0F172A]/80 p-6 transition-all hover:-translate-y-1 hover:border-lime-400/40 hover:bg-[#131D34]"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-lime-400/10 text-lime-400 ring-1 ring-lime-400/20 group-hover:bg-lime-400 group-hover:text-slate-950 transition-colors">
                    <Icon className="h-6 w-6" />
                  </div>
                  <span className="rounded-full bg-slate-800 px-3 py-1 text-xs font-semibold text-slate-300">
                    {cat.courseCount ?? 0} courses
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-bold text-white group-hover:text-lime-300">
                  {cat.name}
                </h3>
                <p className="mt-2 text-sm text-slate-400">{cat.description}</p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 4. Featured Courses */}
      <section className="border-y border-slate-800/80 bg-[#0B1120]/70 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-lime-400">
                Top Rated Curriculum
              </p>
              <h2 className="mt-2 text-3xl font-extrabold text-white">Featured Courses</h2>
            </div>
            <Link
              to="/courses"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-lime-400 hover:text-lime-300"
            >
              View full catalog
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featuredCourses.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        </div>
      </section>

      {/* 5. Why LearnHub? */}
      <section id="why-learnhub" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-widest text-lime-400">
            Built For Outcomes
          </p>
          <h2 className="mt-2 text-3xl font-extrabold text-white">Why LearnHub?</h2>
          <p className="mt-3 text-sm text-slate-400 sm:text-base">
            Every workflow is engineered around measurable skill mastery, real instructor oversight,
            and verifiable credentials.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
          {whyItems.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-800 bg-[#0F172A]/80 p-6 transition hover:border-lime-400/30"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-lime-400/15 text-lime-400">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-white">{item.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-400">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. How It Works */}
      <section className="border-y border-slate-800/80 bg-[#0B1120]/70 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-amber-300">
              5-Step Journey
            </p>
            <h2 className="mt-2 text-3xl font-extrabold text-white">How It Works</h2>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {steps.map((s) => (
              <div
                key={s.step}
                className="relative rounded-2xl border border-slate-800 bg-[#070B14] p-6"
              >
                <span className="font-mono text-2xl font-extrabold text-lime-400">{s.step}</span>
                <h3 className="mt-3 text-base font-bold text-white">{s.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-400">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Testimonials */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-lime-400">
            Learner Stories
          </p>
          <h2 className="mt-2 text-3xl font-extrabold text-white">Trusted by Engineers Worldwide</h2>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {testimonials.map((t) => (
            <div
              key={t.name}
              className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-[#0F172A]/80 p-6"
            >
              <p className="text-sm leading-relaxed text-slate-300">"{t.quote}"</p>
              <div className="mt-6 flex items-center gap-3 border-t border-slate-800 pt-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-lime-400/15 text-xs font-bold text-lime-300">
                  {t.name
                    .split(' ')
                    .map((n) => n[0])
                    .join('')}
                </div>
                <div>
                  <p className="text-sm font-bold text-white">{t.name}</p>
                  <p className="text-xs text-slate-400">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom CTA Banner */}
        <div className="mt-16 rounded-3xl border border-lime-400/30 bg-gradient-to-r from-[#0F172A] via-[#132238] to-[#0F172A] p-8 text-center sm:p-12">
          <h3 className="text-2xl font-extrabold text-white sm:text-3xl">
            Ready to accelerate your technical career?
          </h3>
          <p className="mx-auto mt-3 max-w-xl text-sm text-slate-300">
            Create your free student account or apply as an instructor to publish courses on
            LearnHub.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-4">
            <Link
              to="/register"
              className="rounded-xl bg-lime-400 px-6 py-3 text-sm font-extrabold text-slate-950 transition hover:bg-lime-300"
            >
              Create Free Account
            </Link>
            <Link
              to="/apply-instructor"
              className="rounded-xl border border-slate-700 bg-slate-900 px-6 py-3 text-sm font-bold text-white transition hover:border-lime-400/50"
            >
              Apply as Instructor
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
