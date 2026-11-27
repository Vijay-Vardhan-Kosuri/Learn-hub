import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Award,
  CheckCircle2,
  Circle,
  FileQuestion,
  FileText,
  Megaphone,
  Play,
} from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { STUDENT_SIDEBAR_LINKS } from '../../config/navigation';
import { VideoPlayer } from '../../components/VideoPlayer';
import { api, getApiErrorMessage } from '../../services/api';
import { Certificate, Course, Lesson } from '../../types';

interface LearningResponse {
  enrollment: {
    id: string;
    progressPercent: number;
    status: string;
    lastAccessedLessonId: string | null;
  };
  certificate: Certificate | null;
  eligibility: {
    eligible: boolean;
    reason?: string;
    completedMandatoryLessons: number;
    totalMandatoryLessons: number;
    passedRequiredQuizzesCount: number;
    requiredQuizzesCount: number;
  };
  course: Course;
}

export function LearnCoursePage() {
  const { courseId } = useParams();
  const [data, setData] = useState<LearningResponse | null>(null);
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const loadCourse = async (preserveSelection = false) => {
    try {
      const res = await api.get(`/student/learning/${courseId}`);
      const payload: LearningResponse = res.data.data;
      setData(payload);

      if (!preserveSelection) {
        const allLessons = payload.course.sections?.flatMap((s) => s.lessons) || [];
        const savedId = payload.enrollment.lastAccessedLessonId;
        const found = allLessons.find((l) => l.id === savedId) || allLessons[0];
        if (found) setActiveLessonId(found.id);
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCourse(false);
  }, [courseId]);

  const flatLessons: Lesson[] = useMemo(() => {
    return data?.course.sections?.flatMap((s) => s.lessons) || [];
  }, [data]);

  const activeIndex = flatLessons.findIndex((l) => l.id === activeLessonId);
  const activeLesson = activeIndex >= 0 ? flatLessons[activeIndex] : flatLessons[0];

  const handleSaveProgress = async (watchedSeconds: number, completed?: boolean) => {
    if (!activeLesson) return;
    try {
      const res = await api.patch(`/student/lessons/${activeLesson.id}/progress`, {
        watchedSeconds,
        ...(completed !== undefined ? { completed } : {}),
      });
      if (completed === true) {
        toast.success('Lesson marked as completed!');
      }
      if (res.data.data.certificateIssued) {
        toast.success('Congratulations! Your course certificate has been generated!');
      }
      await loadCourse(true);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const getStreamUrl = (lesson: Lesson) => {
    if (lesson.videoUrl && (lesson.videoUrl.startsWith('http://') || lesson.videoUrl.startsWith('https://'))) {
      return lesson.videoUrl;
    }
    return `/api/videos/stream/${lesson.id}`;
  };

  return (
    <DashboardLayout
      title={data?.course.title || 'Course Player'}
      subtitle="Interactive video learning workspace"
      links={STUDENT_SIDEBAR_LINKS}
    >
      {loading || !data ? (
        <div className="h-96 animate-pulse rounded-2xl bg-[#0F172A]" />
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left Main Video & Lesson Details */}
          <div className="space-y-6 lg:col-span-8">
            {data.certificate && (
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-lime-400/40 bg-lime-400/10 p-4">
                <div className="flex items-center gap-3">
                  <Award className="h-7 w-7 text-lime-400" />
                  <div>
                    <p className="text-sm font-bold text-white">Course Completed &amp; Certified!</p>
                    <p className="text-xs text-lime-200">
                      Certificate ID: <span className="font-mono">{data.certificate.certificateCode}</span>
                    </p>
                  </div>
                </div>
                <a
                  href={`/api/student/certificates/${data.certificate.id}/pdf`}
                  className="rounded-xl bg-lime-400 px-4 py-2 text-xs font-extrabold text-slate-950 hover:bg-lime-300"
                >
                  Download PDF Certificate
                </a>
              </div>
            )}

            {activeLesson ? (
              <>
                <VideoPlayer
                  lessonId={activeLesson.id}
                  src={getStreamUrl(activeLesson)}
                  initialSeconds={activeLesson.watchedSeconds || 0}
                  isCompleted={Boolean(activeLesson.completed)}
                  onSaveProgress={handleSaveProgress}
                  hasPrev={activeIndex > 0}
                  hasNext={activeIndex >= 0 && activeIndex < flatLessons.length - 1}
                  onPrev={() => setActiveLessonId(flatLessons[activeIndex - 1]?.id)}
                  onNext={() => setActiveLessonId(flatLessons[activeIndex + 1]?.id)}
                />

                <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-6">
                  <h2 className="text-xl font-bold text-white">{activeLesson.title}</h2>
                  {activeLesson.description && (
                    <p className="mt-3 text-sm leading-relaxed text-slate-300">
                      {activeLesson.description}
                    </p>
                  )}
                  {activeLesson.resourceUrl && (
                    <div className="mt-4 flex items-center gap-3 rounded-xl border border-slate-800 bg-[#070B14] p-3">
                      <FileText className="h-4 w-4 text-lime-400" />
                      <a
                        href={activeLesson.resourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs font-semibold text-lime-400 hover:underline"
                      >
                        {activeLesson.resourceTitle || 'Download Lesson Resource'}
                      </a>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-8 text-center text-sm text-slate-400">
                No lessons added to this course yet.
              </div>
            )}

            {/* Announcements */}
            {data.course.announcements && data.course.announcements.length > 0 && (
              <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-6">
                <h3 className="flex items-center gap-2 text-sm font-bold text-white">
                  <Megaphone className="h-4 w-4 text-amber-300" />
                  Instructor Announcements
                </h3>
                <div className="mt-4 space-y-3">
                  {data.course.announcements.map((ann) => (
                    <div
                      key={ann.id}
                      className="rounded-xl border border-slate-800 bg-[#070B14] p-4"
                    >
                      <p className="text-sm font-bold text-white">{ann.title}</p>
                      <p className="mt-1 text-xs text-slate-400">{ann.message}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Curriculum & Quiz Sidebar */}
          <div className="space-y-6 lg:col-span-4">
            {/* Progress Box */}
            <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold uppercase tracking-wider text-slate-400">
                  Course Progress
                </span>
                <span className="font-mono text-sm font-extrabold text-lime-400">
                  {data.enrollment.progressPercent}%
                </span>
              </div>
              <div className="mt-2.5 h-2.5 overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-lime-400 to-emerald-400 transition-all"
                  style={{ width: `${data.enrollment.progressPercent}%` }}
                />
              </div>
              {!data.certificate && data.eligibility.reason && (
                <p className="mt-3 text-[11px] text-slate-400">
                  Certificate requirement: {data.eligibility.reason}
                </p>
              )}
            </div>

            {/* Sections & Lessons */}
            <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-5">
              <h3 className="text-sm font-bold text-white">Course Content</h3>
              <div className="mt-4 space-y-4">
                {data.course.sections?.map((sec, idx) => (
                  <div key={sec.id}>
                    <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                      {idx + 1}. {sec.title}
                    </p>
                    <div className="space-y-1.5">
                      {sec.lessons.map((lesson) => {
                        const isActive = activeLesson?.id === lesson.id;
                        return (
                          <button
                            key={lesson.id}
                            type="button"
                            onClick={() => setActiveLessonId(lesson.id)}
                            className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-xs transition ${
                              isActive
                                ? 'bg-lime-400/15 text-lime-300 ring-1 ring-lime-400/40'
                                : 'bg-[#070B14] text-slate-300 hover:bg-slate-800/80'
                            }`}
                          >
                            <span className="flex items-center gap-2 min-w-0">
                              {lesson.completed ? (
                                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                              ) : isActive ? (
                                <Play className="h-4 w-4 shrink-0 text-lime-400" />
                              ) : (
                                <Circle className="h-4 w-4 shrink-0 text-slate-600" />
                              )}
                              <span className="truncate font-medium">{lesson.title}</span>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Assessments */}
            {data.course.quizzes && data.course.quizzes.length > 0 && (
              <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-5">
                <h3 className="flex items-center gap-2 text-sm font-bold text-white">
                  <FileQuestion className="h-4 w-4 text-amber-300" />
                  Assessments
                </h3>
                <div className="mt-3 space-y-2.5">
                  {data.course.quizzes.map((quiz) => {
                    const passed = quiz.attempts?.some((a) => a.passed);
                    return (
                      <div
                        key={quiz.id}
                        className="rounded-xl border border-slate-800 bg-[#070B14] p-3.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs font-bold text-white">{quiz.title}</p>
                          {passed && (
                            <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                              Passed
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-[11px] text-slate-400">
                          {quiz._count?.questions || 0} Questions • Pass: {quiz.passingPercentage}%
                        </p>
                        <Link
                          to={`/student/quiz/${quiz.id}`}
                          className="mt-3 block rounded-lg bg-slate-800 py-1.5 text-center text-xs font-bold text-lime-300 hover:bg-lime-400 hover:text-slate-950"
                        >
                          {passed ? 'View Results / Retake' : 'Take Assessment'}
                        </Link>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
