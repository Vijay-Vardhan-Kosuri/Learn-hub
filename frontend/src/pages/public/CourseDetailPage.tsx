import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Lock,
  PlayCircle,
  Star,
  Users,
  FileQuestion,
} from 'lucide-react';
import { Navbar } from '../../components/Navbar';
import { Footer } from '../../components/Footer';
import { formatDuration } from '../../components/CourseCard';
import { api, getApiErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Course } from '../../types';

export function CourseDetailPage() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/public/courses/${courseId}`)
      .then((res) => setCourse(res.data.data.course))
      .catch(() => setCourse(null))
      .finally(() => setLoading(false));
  }, [courseId]);

  const handleEnroll = async () => {
    if (!user) {
      toast('Please log in as a student to enroll.');
      navigate('/login');
      return;
    }
    if (user.role !== 'STUDENT') {
      toast.error('Only student accounts can enroll in courses.');
      return;
    }
    if (!course) return;
    setEnrolling(true);
    try {
      await api.post('/student/enrollments', { courseId: course.id });
      toast.success('Enrolled successfully!');
      navigate(`/student/learn/${course.id}`);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setEnrolling(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#070B14]">
        <Navbar />
        <div className="mx-auto max-w-6xl px-4 py-16">
          <div className="h-96 animate-pulse rounded-3xl bg-[#0F172A]" />
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-[#070B14] text-slate-100">
        <Navbar />
        <div className="mx-auto max-w-3xl px-4 py-24 text-center">
          <h1 className="text-2xl font-bold text-white">Course Not Found</h1>
          <p className="mt-2 text-sm text-slate-400">
            This course may be unpublished or removed.
          </p>
          <Link
            to="/courses"
            className="mt-6 inline-block rounded-xl bg-lime-400 px-5 py-2.5 text-sm font-bold text-slate-950"
          >
            Back to Courses
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const totalLessons =
    course.sections?.reduce((acc, s) => acc + s.lessons.length, 0) || 0;

  return (
    <div className="min-h-screen bg-[#070B14] text-slate-100">
      <Navbar />

      {/* Header Banner */}
      <section className="border-b border-slate-800 bg-[#0B1120]">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-8">
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className="rounded-full bg-lime-400/15 px-3 py-1 font-bold text-lime-300">
                {course.category?.name}
              </span>
              <span className="rounded-full border border-slate-700 px-3 py-1 font-semibold text-slate-300">
                {course.difficulty}
              </span>
              <span className="inline-flex items-center gap-1 font-semibold text-amber-300">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                {course.ratingAvg.toFixed(1)} rating
              </span>
            </div>

            <h1 className="mt-4 text-3xl font-extrabold text-white sm:text-4xl">
              {course.title}
            </h1>
            {course.subtitle && (
              <p className="mt-3 text-base text-slate-300">{course.subtitle}</p>
            )}
            <p className="mt-4 text-sm leading-relaxed text-slate-400">{course.description}</p>

            <div className="mt-6 flex flex-wrap items-center gap-6 text-xs text-slate-300">
              <span className="inline-flex items-center gap-2">
                <Clock className="h-4 w-4 text-lime-400" />
                {formatDuration(course.durationMinutes)}
              </span>
              <span className="inline-flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-lime-400" />
                {totalLessons} Lessons
              </span>
              <span className="inline-flex items-center gap-2">
                <FileQuestion className="h-4 w-4 text-lime-400" />
                {course.quizzes?.length || 0} Assessments
              </span>
              <span className="inline-flex items-center gap-2">
                <Users className="h-4 w-4 text-lime-400" />
                {course.enrollmentCount || 0} Enrolled Students
              </span>
            </div>
          </div>

          {/* Enrollment Card */}
          <div className="lg:col-span-4">
            <div className="overflow-hidden rounded-2xl border border-slate-800 bg-[#0F172A] shadow-2xl">
              <img
                src={course.thumbnailUrl || '/uploads/thumbnails/cloud-k8s.svg'}
                alt={course.title}
                className="aspect-video w-full object-cover"
              />
              <div className="p-6">
                {course.isEnrolled ? (
                  <Link
                    to={`/student/learn/${course.id}`}
                    className="block w-full rounded-xl bg-lime-400 py-3 text-center text-sm font-extrabold text-slate-950 transition hover:bg-lime-300"
                  >
                    Continue Learning →
                  </Link>
                ) : (
                  <button
                    type="button"
                    disabled={enrolling}
                    onClick={handleEnroll}
                    className="w-full rounded-xl bg-lime-400 py-3 text-sm font-extrabold text-slate-950 transition hover:bg-lime-300 disabled:opacity-60"
                  >
                    {enrolling ? 'Enrolling...' : 'Enroll in Course'}
                  </button>
                )}

                <ul className="mt-5 space-y-2.5 text-xs text-slate-300">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-lime-400" />
                    Automatic video progress tracking
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-lime-400" />
                    Graded quizzes &amp; instant feedback
                  </li>
                  <li className="flex items-center gap-2">
                    <Award className="h-4 w-4 text-amber-300" />
                    Verified PDF certificate on completion
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Details & Curriculum */}
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="space-y-10 lg:col-span-8">
          {course.learningObjectives && course.learningObjectives.length > 0 && (
            <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-6">
              <h2 className="text-lg font-bold text-white">What You Will Learn</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {course.learningObjectives.map((obj, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 text-sm text-slate-300">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-lime-400" />
                    <span>{obj}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Curriculum */}
          <div>
            <h2 className="text-xl font-bold text-white">Course Curriculum</h2>
            <div className="mt-4 space-y-4">
              {course.sections?.map((section, sIdx) => (
                <div
                  key={section.id}
                  className="overflow-hidden rounded-2xl border border-slate-800 bg-[#0F172A]"
                >
                  <div className="border-b border-slate-800 bg-slate-900/60 px-5 py-4">
                    <h3 className="text-sm font-bold text-white">
                      Section {sIdx + 1}: {section.title}
                    </h3>
                    {section.description && (
                      <p className="mt-1 text-xs text-slate-400">{section.description}</p>
                    )}
                  </div>
                  <div className="divide-y divide-slate-800/70">
                    {section.lessons.map((lesson) => (
                      <div
                        key={lesson.id}
                        className="flex items-center justify-between gap-4 px-5 py-3.5 text-sm"
                      >
                        <div className="flex items-center gap-3">
                          {lesson.isFreePreview ? (
                            <PlayCircle className="h-4 w-4 text-lime-400" />
                          ) : (
                            <Lock className="h-4 w-4 text-slate-500" />
                          )}
                          <span className="text-slate-200">{lesson.title}</span>
                          {lesson.isFreePreview && (
                            <span className="rounded bg-lime-400/15 px-2 py-0.5 text-[10px] font-bold text-lime-300">
                              Preview
                            </span>
                          )}
                        </div>
                        <span className="font-mono text-xs text-slate-500">
                          {Math.max(1, Math.round(lesson.durationSeconds / 60))}m
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Instructor & Prerequisites Sidebar */}
        <div className="space-y-6 lg:col-span-4">
          <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-6">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">
              Instructor
            </h3>
            <div className="mt-4 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-lime-400/15 text-base font-extrabold text-lime-300">
                {course.instructor.firstName[0]}
                {course.instructor.lastName[0]}
              </div>
              <div>
                <p className="text-base font-bold text-white">
                  {course.instructor.firstName} {course.instructor.lastName}
                </p>
                <p className="text-xs text-lime-400">{course.instructor.headline}</p>
              </div>
            </div>
            {course.instructor.bio && (
              <p className="mt-4 text-xs leading-relaxed text-slate-400">
                {course.instructor.bio}
              </p>
            )}
          </div>

          {course.prerequisites && course.prerequisites.length > 0 && (
            <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-6">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">
                Prerequisites
              </h3>
              <ul className="mt-3 list-disc space-y-2 pl-4 text-xs text-slate-300">
                {course.prerequisites.map((p, idx) => (
                  <li key={idx}>{p}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
}
