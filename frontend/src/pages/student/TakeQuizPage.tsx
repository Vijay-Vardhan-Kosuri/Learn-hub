import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Send,
  XCircle,
} from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { STUDENT_SIDEBAR_LINKS } from '../../config/navigation';
import { api, getApiErrorMessage } from '../../services/api';
import { Question, QuizAttempt } from '../../types';

interface QuizPayload {
  id: string;
  courseId: string;
  courseTitle: string;
  title: string;
  description?: string | null;
  timeLimitMinutes: number;
  totalMarks: number;
  passingPercentage: number;
  maxAttempts: number;
  attemptsRemaining: number;
  questions: Question[];
  attempts: QuizAttempt[];
}

interface ReviewItem {
  questionId: string;
  selectedOptionId: string | null;
  correctOptionId: string | null;
  isCorrect: boolean;
  marksAwarded: number;
  explanation?: string | null;
}

export function TakeQuizPage() {
  const { quizId } = useParams();
  const [quiz, setQuiz] = useState<QuizPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [started, setStarted] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{
    attempt: QuizAttempt;
    review: ReviewItem[];
    certificateIssued: boolean;
  } | null>(null);

  const loadQuiz = () => {
    setLoading(true);
    api
      .get(`/student/quizzes/${quizId}`)
      .then((res) => setQuiz(res.data.data.quiz))
      .catch((err) => toast.error(getApiErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadQuiz();
  }, [quizId]);

  useEffect(() => {
    if (!started || result || secondsLeft <= 0) return;
    const timer = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          clearInterval(timer);
          handleSubmit();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [started, result, secondsLeft]);

  const handleStart = () => {
    if (!quiz) return;
    setResult(null);
    setAnswers({});
    setCurrentIdx(0);
    setSecondsLeft(quiz.timeLimitMinutes * 60);
    setStarted(true);
  };

  const handleSubmit = async () => {
    if (!quiz || submitting) return;
    setSubmitting(true);
    try {
      const formatted = Object.entries(answers).map(([questionId, selectedOptionId]) => ({
        questionId,
        selectedOptionId,
      }));
      const res = await api.post(`/student/quizzes/${quiz.id}/submit`, {
        answers: formatted,
      });
      setResult(res.data.data);
      setStarted(false);
      toast.success(
        res.data.data.attempt.passed ? 'Assessment passed!' : 'Assessment submitted.',
      );
      if (res.data.data.certificateIssued) {
        toast.success('Course completion certificate generated!');
      }
      loadQuiz();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const currentQuestion = quiz?.questions[currentIdx];

  return (
    <DashboardLayout
      title={quiz?.title || 'Assessment'}
      subtitle={quiz?.courseTitle || 'Quiz Runner'}
      links={STUDENT_SIDEBAR_LINKS}
    >
      {loading || !quiz ? (
        <div className="h-72 animate-pulse rounded-2xl bg-[#0F172A]" />
      ) : result ? (
        <div className="mx-auto max-w-3xl space-y-6">
          <div className="rounded-3xl border border-slate-800 bg-[#0F172A] p-8 text-center">
            {result.attempt.passed ? (
              <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-400" />
            ) : (
              <XCircle className="mx-auto h-14 w-14 text-rose-400" />
            )}
            <h2 className="mt-4 text-2xl font-extrabold text-white">
              {result.attempt.passed ? 'Congratulations! You Passed!' : 'Keep Practicing'}
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Score: <span className="font-bold text-white">{result.attempt.score}</span> /{' '}
              {result.attempt.totalMarks} ({result.attempt.percentage}%) • Required:{' '}
              {quiz.passingPercentage}%
            </p>

            {result.certificateIssued && (
              <div className="mt-5 inline-flex items-center gap-2 rounded-xl border border-lime-400/40 bg-lime-400/15 px-4 py-2 text-xs font-bold text-lime-300">
                <Award className="h-4 w-4" />
                Verified Course Certificate Earned!
              </div>
            )}

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                to={`/student/learn/${quiz.courseId}`}
                className="rounded-xl border border-slate-700 bg-slate-900 px-5 py-2.5 text-xs font-bold text-white"
              >
                Back to Course
              </Link>
              {quiz.attemptsRemaining > 0 && !result.attempt.passed && (
                <button
                  type="button"
                  onClick={handleStart}
                  className="rounded-xl bg-lime-400 px-5 py-2.5 text-xs font-extrabold text-slate-950"
                >
                  Retry Quiz ({quiz.attemptsRemaining} left)
                </button>
              )}
            </div>
          </div>

          {/* Question Review */}
          <div className="space-y-4">
            <h3 className="text-base font-bold text-white">Answer Breakdown</h3>
            {quiz.questions.map((q, idx) => {
              const rev = result.review.find((r) => r.questionId === q.id);
              return (
                <div
                  key={q.id}
                  className="rounded-2xl border border-slate-800 bg-[#0F172A] p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm font-bold text-white">
                      {idx + 1}. {q.prompt}
                    </p>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        rev?.isCorrect
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : 'bg-rose-500/15 text-rose-300'
                      }`}
                    >
                      {rev?.marksAwarded || 0}/{q.marks} pts
                    </span>
                  </div>
                  <div className="mt-3 space-y-1.5">
                    {q.options.map((opt) => {
                      const isChosen = rev?.selectedOptionId === opt.id;
                      const isRight = rev?.correctOptionId === opt.id;
                      return (
                        <div
                          key={opt.id}
                          className={`rounded-xl border px-3.5 py-2 text-xs ${
                            isRight
                              ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-200'
                              : isChosen
                                ? 'border-rose-500/50 bg-rose-500/10 text-rose-200'
                                : 'border-slate-800 bg-[#070B14] text-slate-400'
                          }`}
                        >
                          {opt.text}{' '}
                          {isRight && <span className="ml-2 font-bold text-emerald-400">✓ Correct</span>}
                          {isChosen && !isRight && (
                            <span className="ml-2 font-bold text-rose-400">✗ Your Choice</span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  {rev?.explanation && (
                    <p className="mt-3 text-xs text-slate-400">
                      <span className="font-semibold text-lime-400">Explanation:</span>{' '}
                      {rev.explanation}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : !started ? (
        <div className="mx-auto max-w-3xl space-y-6">
          <div className="rounded-3xl border border-slate-800 bg-[#0F172A] p-8">
            <h2 className="text-2xl font-extrabold text-white">{quiz.title}</h2>
            {quiz.description && (
              <p className="mt-2 text-sm text-slate-400">{quiz.description}</p>
            )}

            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="rounded-xl border border-slate-800 bg-[#070B14] p-3.5">
                <p className="text-[11px] text-slate-400">Questions</p>
                <p className="mt-1 text-lg font-extrabold text-white">{quiz.questions.length}</p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#070B14] p-3.5">
                <p className="text-[11px] text-slate-400">Time Limit</p>
                <p className="mt-1 text-lg font-extrabold text-white">
                  {quiz.timeLimitMinutes}m
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#070B14] p-3.5">
                <p className="text-[11px] text-slate-400">Passing Score</p>
                <p className="mt-1 text-lg font-extrabold text-lime-400">
                  {quiz.passingPercentage}%
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#070B14] p-3.5">
                <p className="text-[11px] text-slate-400">Attempts Left</p>
                <p className="mt-1 text-lg font-extrabold text-amber-300">
                  {quiz.attemptsRemaining} / {quiz.maxAttempts}
                </p>
              </div>
            </div>

            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                disabled={quiz.attemptsRemaining <= 0 || quiz.questions.length === 0}
                onClick={handleStart}
                className="rounded-xl bg-lime-400 px-6 py-3 text-sm font-extrabold text-slate-950 transition hover:bg-lime-300 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {quiz.attemptsRemaining <= 0 ? 'No Attempts Remaining' : 'Start Assessment'}
              </button>
              <Link
                to={`/student/learn/${quiz.courseId}`}
                className="rounded-xl border border-slate-700 px-5 py-3 text-sm font-semibold text-slate-300 hover:bg-slate-800"
              >
                Back to Course
              </Link>
            </div>
          </div>

          {quiz.attempts.length > 0 && (
            <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-6">
              <h3 className="text-sm font-bold text-white">Previous Attempts</h3>
              <div className="mt-3 space-y-2">
                {quiz.attempts.map((a) => (
                  <div
                    key={a.id}
                    className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#070B14] px-4 py-3 text-xs"
                  >
                    <span className="font-semibold text-slate-200">
                      Attempt #{a.attemptNumber}
                    </span>
                    <span className="text-slate-400">
                      {a.score}/{a.totalMarks} marks
                    </span>
                    <span
                      className={`font-bold ${a.passed ? 'text-emerald-400' : 'text-rose-400'}`}
                    >
                      {a.percentage}% ({a.passed ? 'Passed' : 'Failed'})
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="mx-auto max-w-3xl space-y-6">
          {/* Active Quiz Header */}
          <div className="flex items-center justify-between rounded-2xl border border-slate-800 bg-[#0F172A] px-5 py-4">
            <span className="text-xs font-bold text-slate-300">
              Question {currentIdx + 1} of {quiz.questions.length}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400/15 px-3 py-1.5 font-mono text-xs font-bold text-amber-300">
              <Clock className="h-4 w-4" />
              {formatTimer(secondsLeft)}
            </span>
          </div>

          {/* Question Navigator Pills */}
          <div className="flex flex-wrap gap-2">
            {quiz.questions.map((q, idx) => {
              const answered = Boolean(answers[q.id]);
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setCurrentIdx(idx)}
                  className={`h-8 w-8 rounded-lg text-xs font-bold transition ${
                    idx === currentIdx
                      ? 'bg-lime-400 text-slate-950'
                      : answered
                        ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                        : 'border border-slate-800 bg-[#0F172A] text-slate-400'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          {currentQuestion && (
            <div className="rounded-3xl border border-slate-800 bg-[#0F172A] p-6 sm:p-8">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>{currentQuestion.type.replace('_', ' ')}</span>
                <span>{currentQuestion.marks} mark(s)</span>
              </div>
              <h3 className="mt-3 text-lg font-bold text-white">{currentQuestion.prompt}</h3>

              <div className="mt-6 space-y-3">
                {currentQuestion.options.map((opt) => {
                  const selected = answers[currentQuestion.id] === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        setAnswers((prev) => ({ ...prev, [currentQuestion.id]: opt.id }))
                      }
                      className={`flex w-full items-center gap-3 rounded-xl border p-4 text-left text-sm transition ${
                        selected
                          ? 'border-lime-400 bg-lime-400/10 text-white'
                          : 'border-slate-800 bg-[#070B14] text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <span
                        className={`h-4 w-4 shrink-0 rounded-full border-2 ${
                          selected ? 'border-lime-400 bg-lime-400' : 'border-slate-600'
                        }`}
                      />
                      <span>{opt.text}</span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-8 flex items-center justify-between border-t border-slate-800 pt-5">
                <button
                  type="button"
                  disabled={currentIdx === 0}
                  onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-300 disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </button>

                {currentIdx < quiz.questions.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setCurrentIdx((i) => i + 1)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 px-4 py-2 text-xs font-bold text-white hover:bg-slate-700"
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleSubmit}
                    className="inline-flex items-center gap-2 rounded-xl bg-lime-400 px-5 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-lime-300 disabled:opacity-60"
                  >
                    <Send className="h-3.5 w-3.5" />
                    {submitting ? 'Grading...' : 'Submit Assessment'}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
