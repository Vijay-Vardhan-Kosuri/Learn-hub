import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  FileQuestion,
  PlayCircle,
  TrendingUp,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { STUDENT_SIDEBAR_LINKS } from '../../config/navigation';
import { api, getApiErrorMessage } from '../../services/api';
import { CourseCard } from '../../components/CourseCard';
import { Certificate, Course } from '../../types';

interface StudentDashboardData {
  stats: {
    enrolledCount: number;
    inProgressCount: number;
    completedCount: number;
    certificatesCount: number;
    overallProgress: number;
  };
  enrollments: Array<{
    id: string;
    courseId: string;
    status: string;
    progressPercent: number;
    completedLessonsCount: number;
    totalLessonsCount: number;
    course: Course;
  }>;
  upcomingAssessments: Array<{
    id: string;
    title: string;
    courseId: string;
    courseTitle: string;
    timeLimitMinutes: number;
    passingPercentage: number;
  }>;
  recentActivity: Array<{
    id: string;
    quizId: string;
    quizTitle: string;
    courseTitle: string;
    score: number;
    totalMarks: number;
    percentage: number;
    passed: boolean;
    submittedAt: string;
  }>;
  certificates: Certificate[];
  recommendedCourses: Course[];
}

export function StudentDashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState<StudentDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [enrollingId, setEnrollingId] = useState<string | null>(null);

  const loadDashboard = () => {
    api
      .get('/student/dashboard')
      .then((res) => setData(res.data.data))
      .catch((err) => toast.error(getApiErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleEnroll = async (courseId: string) => {
    setEnrollingId(courseId);
    try {
      await api.post('/student/enrollments', { courseId });
      toast.success('Enrolled! Opening course...');
      navigate(`/student/learn/${courseId}`);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setEnrollingId(null);
    }
  };

  const chartData =
    data?.enrollments.map((e) => ({
      name: e.course.title.length > 20 ? `${e.course.title.slice(0, 20)}...` : e.course.title,
      progress: e.progressPercent,
    })) || [];

  return (
    <DashboardLayout
      title="Student Dashboard"
      subtitle="Track your enrolled courses, assessments, and certificates."
      links={STUDENT_SIDEBAR_LINKS}
    >
      {loading || !data ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-[#0F172A]" />
          ))}
        </div>
      ) : (
        <div className="space-y-8">
          {/* Stat Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Enrolled Courses
                </span>
                <BookOpen className="h-5 w-5 text-lime-400" />
              </div>
              <p className="mt-3 text-3xl font-extrabold text-white">{data.stats.enrolledCount}</p>
              <p className="mt-1 text-xs text-slate-400">
                {data.stats.inProgressCount} currently active
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Completed
                </span>
                <CheckCircle2 className="h-5 w-5 text-emerald-400" />
              </div>
              <p className="mt-3 text-3xl font-extrabold text-white">{data.stats.completedCount}</p>
              <p className="mt-1 text-xs text-emerald-400">All mandatory items done</p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Overall Progress
                </span>
                <TrendingUp className="h-5 w-5 text-sky-400" />
              </div>
              <p className="mt-3 text-3xl font-extrabold text-white">
                {data.stats.overallProgress}%
              </p>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-lime-400"
                  style={{ width: `${data.stats.overallProgress}%` }}
                />
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Certificates Earned
                </span>
                <Award className="h-5 w-5 text-amber-400" />
              </div>
              <p className="mt-3 text-3xl font-extrabold text-white">
                {data.stats.certificatesCount}
              </p>
              <Link
                to="/student/certificates"
                className="mt-1 inline-block text-xs font-semibold text-lime-400 hover:underline"
              >
                View credentials →
              </Link>
            </div>
          </div>

          {/* Active Courses + Progress Chart */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-6 lg:col-span-7">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-white">Continue Learning</h2>
                <Link to="/student/my-courses" className="text-xs font-semibold text-lime-400">
                  All courses →
                </Link>
              </div>
              <div className="mt-4 space-y-3">
                {data.enrollments.length === 0 ? (
                  <p className="py-8 text-center text-sm text-slate-400">
                    You have not enrolled in any courses yet. Explore recommendations below!
                  </p>
                ) : (
                  data.enrollments.slice(0, 4).map((enr) => (
                    <div
                      key={enr.id}
                      className="flex flex-col justify-between gap-4 rounded-xl border border-slate-800 bg-[#070B14] p-4 sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0 flex-1">
                        <span className="text-[11px] font-semibold text-lime-400">
                          {enr.course.category?.name}
                        </span>
                        <h3 className="truncate text-sm font-bold text-white">
                          {enr.course.title}
                        </h3>
                        <div className="mt-2 flex items-center gap-3">
                          <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-800">
                            <div
                              className="h-full rounded-full bg-lime-400"
                              style={{ width: `${enr.progressPercent}%` }}
                            />
                          </div>
                          <span className="font-mono text-xs font-bold text-slate-300">
                            {enr.progressPercent}%
                          </span>
                        </div>
                      </div>
                      <Link
                        to={`/student/learn/${enr.courseId}`}
                        className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-lime-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-lime-300"
                      >
                        <PlayCircle className="h-4 w-4" />
                        Resume
                      </Link>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-6 lg:col-span-5">
              <h2 className="text-base font-bold text-white">Course Completion (%)</h2>
              <div className="mt-4 h-64">
                {chartData.length === 0 ? (
                  <div className="flex h-full items-center justify-center text-xs text-slate-500">
                    Enroll in courses to view progress analytics.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                      <XAxis dataKey="name" tick={{ fill: '#94A3B8', fontSize: 10 }} />
                      <YAxis domain={[0, 100]} tick={{ fill: '#94A3B8', fontSize: 11 }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#0B1120',
                          borderColor: '#334155',
                          borderRadius: '12px',
                          fontSize: '12px',
                        }}
                      />
                      <Bar dataKey="progress" fill="#84CC16" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>
          </div>

          {/* Upcoming Assessments & Recent Activity */}
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-6">
              <h2 className="flex items-center gap-2 text-base font-bold text-white">
                <FileQuestion className="h-5 w-5 text-amber-300" />
                Upcoming Assessments
              </h2>
              <div className="mt-4 space-y-3">
                {data.upcomingAssessments.length === 0 ? (
                  <p className="text-xs text-slate-400">
                    No pending assessments right now. Great job!
                  </p>
                ) : (
                  data.upcomingAssessments.map((quiz) => (
                    <div
                      key={quiz.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#070B14] p-4"
                    >
                      <div>
                        <p className="text-sm font-bold text-white">{quiz.title}</p>
                        <p className="text-xs text-slate-400">
                          {quiz.courseTitle} •{' '}
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3 w-3" /> {quiz.timeLimitMinutes}m
                          </span>{' '}
                          • Pass: {quiz.passingPercentage}%
                        </p>
                      </div>
                      <Link
                        to={`/student/quiz/${quiz.id}`}
                        className="rounded-xl border border-lime-400/40 bg-lime-400/10 px-3.5 py-2 text-xs font-bold text-lime-300 hover:bg-lime-400 hover:text-slate-950"
                      >
                        Start Quiz
                      </Link>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-6">
              <h2 className="text-base font-bold text-white">Recent Assessment Activity</h2>
              <div className="mt-4 space-y-3">
                {data.recentActivity.length === 0 ? (
                  <p className="text-xs text-slate-400">No quiz attempts recorded yet.</p>
                ) : (
                  data.recentActivity.map((act) => (
                    <div
                      key={act.id}
                      className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#070B14] p-4"
                    >
                      <div>
                        <p className="text-sm font-bold text-white">{act.quizTitle}</p>
                        <p className="text-xs text-slate-400">{act.courseTitle}</p>
                      </div>
                      <div className="text-right">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                            act.passed
                              ? 'bg-emerald-500/15 text-emerald-300'
                              : 'bg-rose-500/15 text-rose-300'
                          }`}
                        >
                          {act.percentage}% ({act.passed ? 'Passed' : 'Retry'})
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Recommended Courses */}
          {data.recommendedCourses.length > 0 && (
            <div>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-bold text-white">Recommended For You</h2>
                <Link to="/courses" className="text-xs font-semibold text-lime-400">
                  Explore catalog →
                </Link>
              </div>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                {data.recommendedCourses.map((c) => (
                  <CourseCard
                    key={c.id}
                    course={c}
                    onEnroll={handleEnroll}
                    enrolling={enrollingId === c.id}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
