import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { CheckCircle2, Plus, Trash2 } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { INSTRUCTOR_SIDEBAR_LINKS } from '../../config/navigation';
import { api, getApiErrorMessage } from '../../services/api';
import { Course, Question } from '../../types';

interface InstructorQuiz {
  id: string;
  title: string;
  description?: string | null;
  timeLimitMinutes: number;
  passingPercentage: number;
  maxAttempts: number;
  totalMarks: number;
  questions: Question[];
}

export function InstructorQuizzesPage() {
  const { courseId } = useParams();
  const [course, setCourse] = useState<Course | null>(null);
  const [quizzes, setQuizzes] = useState<InstructorQuiz[]>([]);
  const [selectedQuizId, setSelectedQuizId] = useState('');
  const [loading, setLoading] = useState(true);

  // Create Quiz form
  const [quizTitle, setQuizTitle] = useState('');
  const [quizDesc, setQuizDesc] = useState('');
  const [timeLimit, setTimeLimit] = useState(15);
  const [passingPct, setPassingPct] = useState(70);
  const [maxAttempts, setMaxAttempts] = useState(3);

  // Add Question form
  const [qPrompt, setQPrompt] = useState('');
  const [qType, setQType] = useState<'MULTIPLE_CHOICE' | 'TRUE_FALSE'>('MULTIPLE_CHOICE');
  const [qMarks, setQMarks] = useState(1);
  const [qExplanation, setQExplanation] = useState('');
  const [options, setOptions] = useState([
    { text: '', isCorrect: true },
    { text: '', isCorrect: false },
    { text: '', isCorrect: false },
    { text: '', isCorrect: false },
  ]);

  const loadData = () => {
    api
      .get(`/instructor/courses/${courseId}`)
      .then((res) => {
        const c = res.data.data.course;
        setCourse(c);
        setQuizzes(c.quizzes || []);
        if ((c.quizzes || []).length > 0 && !selectedQuizId) {
          setSelectedQuizId(c.quizzes[0].id);
        }
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, [courseId]);

  const handleTypeChange = (nextType: 'MULTIPLE_CHOICE' | 'TRUE_FALSE') => {
    setQType(nextType);
    if (nextType === 'TRUE_FALSE') {
      setOptions([
        { text: 'True', isCorrect: true },
        { text: 'False', isCorrect: false },
      ]);
    } else {
      setOptions([
        { text: '', isCorrect: true },
        { text: '', isCorrect: false },
        { text: '', isCorrect: false },
        { text: '', isCorrect: false },
      ]);
    }
  };

  const handleCreateQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/instructor/quizzes', {
        courseId,
        title: quizTitle,
        description: quizDesc,
        timeLimitMinutes: Number(timeLimit),
        passingPercentage: Number(passingPct),
        maxAttempts: Number(maxAttempts),
      });
      toast.success('Quiz created!');
      setQuizTitle('');
      setQuizDesc('');
      setSelectedQuizId(res.data.data.quiz.id);
      loadData();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleAddQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedQuizId) {
      toast.error('Create or select a quiz first.');
      return;
    }
    const validOptions = options.filter((o) => o.text.trim().length > 0);
    if (validOptions.length < 2 || !validOptions.some((o) => o.isCorrect)) {
      toast.error('Provide at least 2 options and mark 1 as correct.');
      return;
    }
    try {
      await api.post(`/instructor/quizzes/${selectedQuizId}/questions`, {
        prompt: qPrompt,
        type: qType,
        marks: Number(qMarks),
        explanation: qExplanation || undefined,
        options: validOptions,
      });
      toast.success('Question added!');
      setQPrompt('');
      setQExplanation('');
      handleTypeChange(qType);
      loadData();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleDeleteQuiz = async (qId: string) => {
    if (!window.confirm('Delete this quiz and all questions?')) return;
    try {
      await api.delete(`/instructor/quizzes/${qId}`);
      toast.success('Quiz deleted.');
      setSelectedQuizId('');
      loadData();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleDeleteQuestion = async (qId: string, questionId: string) => {
    try {
      await api.delete(`/instructor/quizzes/${qId}/questions/${questionId}`);
      toast.success('Question removed.');
      loadData();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const activeQuiz = quizzes.find((q) => q.id === selectedQuizId) || quizzes[0];

  return (
    <DashboardLayout
      title={`Quizzes: ${course?.title || ''}`}
      subtitle="Create assessments, configure passing marks, and author questions."
      links={INSTRUCTOR_SIDEBAR_LINKS}
    >
      {loading ? (
        <div className="h-72 animate-pulse rounded-2xl bg-[#0F172A]" />
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <div className="flex items-center justify-between">
              <div className="flex flex-wrap gap-2">
                {quizzes.map((q) => (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setSelectedQuizId(q.id)}
                    className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                      activeQuiz?.id === q.id
                        ? 'bg-lime-400 text-slate-950'
                        : 'border border-slate-800 bg-[#0F172A] text-slate-300'
                    }`}
                  >
                    {q.title}
                  </button>
                ))}
              </div>
              <Link
                to={`/instructor/courses/${courseId}/lessons`}
                className="text-xs font-bold text-lime-400 hover:underline"
              >
                ← Lessons
              </Link>
            </div>

            {activeQuiz ? (
              <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-6 space-y-4">
                <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-4">
                  <div>
                    <h2 className="text-lg font-bold text-white">{activeQuiz.title}</h2>
                    <p className="mt-1 text-xs text-slate-400">
                      {activeQuiz.timeLimitMinutes}m limit • Pass: {activeQuiz.passingPercentage}% •{' '}
                      Max Attempts: {activeQuiz.maxAttempts} • Total Marks: {activeQuiz.totalMarks}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteQuiz(activeQuiz.id)}
                    className="rounded-lg p-1.5 text-rose-400 hover:bg-rose-500/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {activeQuiz.questions.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    No questions yet. Add questions using the form on the right.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {activeQuiz.questions.map((q, idx) => (
                      <div
                        key={q.id}
                        className="rounded-xl border border-slate-800 bg-[#070B14] p-4"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-xs font-bold text-white">
                            {idx + 1}. {q.prompt} ({q.marks} pt)
                          </p>
                          <button
                            type="button"
                            onClick={() => handleDeleteQuestion(activeQuiz.id, q.id)}
                            className="text-rose-400 hover:text-rose-300"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
                          {q.options.map((opt) => (
                            <div
                              key={opt.id}
                              className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] ${
                                opt.isCorrect
                                  ? 'bg-emerald-500/15 text-emerald-300 font-semibold'
                                  : 'bg-slate-900 text-slate-400'
                              }`}
                            >
                              {opt.isCorrect && <CheckCircle2 className="h-3 w-3 shrink-0" />}
                              <span>{opt.text}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-8 text-center text-sm text-slate-400">
                No quizzes created for this course yet.
              </div>
            )}
          </div>

          <div className="space-y-6 lg:col-span-5">
            <form
              onSubmit={handleCreateQuiz}
              className="space-y-3 rounded-2xl border border-slate-800 bg-[#0F172A] p-5"
            >
              <h3 className="text-sm font-bold text-white">Create New Quiz</h3>
              <input
                type="text"
                required
                value={quizTitle}
                onChange={(e) => setQuizTitle(e.target.value)}
                placeholder="Quiz title"
                className="w-full rounded-xl border border-slate-800 bg-[#070B14] px-3 py-2 text-xs text-white focus:border-lime-400 focus:outline-none"
              />
              <input
                type="text"
                value={quizDesc}
                onChange={(e) => setQuizDesc(e.target.value)}
                placeholder="Description (optional)"
                className="w-full rounded-xl border border-slate-800 bg-[#070B14] px-3 py-2 text-xs text-white focus:border-lime-400 focus:outline-none"
              />
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="mb-1 block text-[10px] text-slate-400">Time (min)</label>
                  <input
                    type="number"
                    min={1}
                    value={timeLimit}
                    onChange={(e) => setTimeLimit(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-800 bg-[#070B14] px-2.5 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[10px] text-slate-400">Pass %</label>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={passingPct}
                    onChange={(e) => setPassingPct(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-800 bg-[#070B14] px-2.5 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[10px] text-slate-400">Attempts</label>
                  <input
                    type="number"
                    min={1}
                    value={maxAttempts}
                    onChange={(e) => setMaxAttempts(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-800 bg-[#070B14] px-2.5 py-2 text-xs text-white"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 px-4 py-2 text-xs font-bold text-lime-300 hover:bg-lime-400 hover:text-slate-950"
              >
                <Plus className="h-3.5 w-3.5" />
                Create Quiz
              </button>
            </form>

            {activeQuiz && (
              <form
                onSubmit={handleAddQuestion}
                className="space-y-3 rounded-2xl border border-slate-800 bg-[#0F172A] p-5"
              >
                <h3 className="text-sm font-bold text-white">
                  Add Question to "{activeQuiz.title}"
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={qType}
                    onChange={(e) =>
                      handleTypeChange(e.target.value as 'MULTIPLE_CHOICE' | 'TRUE_FALSE')
                    }
                    className="rounded-xl border border-slate-800 bg-[#070B14] px-3 py-2 text-xs text-white"
                  >
                    <option value="MULTIPLE_CHOICE">Multiple Choice</option>
                    <option value="TRUE_FALSE">True / False</option>
                  </select>
                  <input
                    type="number"
                    min={1}
                    value={qMarks}
                    onChange={(e) => setQMarks(Number(e.target.value))}
                    placeholder="Marks"
                    className="rounded-xl border border-slate-800 bg-[#070B14] px-3 py-2 text-xs text-white"
                  />
                </div>

                <textarea
                  rows={2}
                  required
                  value={qPrompt}
                  onChange={(e) => setQPrompt(e.target.value)}
                  placeholder="Enter question prompt..."
                  className="w-full rounded-xl border border-slate-800 bg-[#070B14] px-3 py-2 text-xs text-white"
                />

                <div className="space-y-2">
                  <p className="text-[11px] font-semibold text-slate-400">
                    Answer Options (select correct answer)
                  </p>
                  {options.map((opt, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="correctOption"
                        checked={opt.isCorrect}
                        onChange={() =>
                          setOptions((prev) =>
                            prev.map((o, i) => ({ ...o, isCorrect: i === idx })),
                          )
                        }
                        className="accent-lime-400"
                      />
                      <input
                        type="text"
                        value={opt.text}
                        onChange={(e) =>
                          setOptions((prev) =>
                            prev.map((o, i) => (i === idx ? { ...o, text: e.target.value } : o)),
                          )
                        }
                        placeholder={`Option ${idx + 1}`}
                        className="flex-1 rounded-lg border border-slate-800 bg-[#070B14] px-3 py-1.5 text-xs text-white"
                      />
                    </div>
                  ))}
                </div>

                <input
                  type="text"
                  value={qExplanation}
                  onChange={(e) => setQExplanation(e.target.value)}
                  placeholder="Explanation shown after submission (optional)"
                  className="w-full rounded-xl border border-slate-800 bg-[#070B14] px-3 py-2 text-xs text-white"
                />

                <button
                  type="submit"
                  className="w-full rounded-xl bg-lime-400 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-lime-300"
                >
                  Add Question
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
