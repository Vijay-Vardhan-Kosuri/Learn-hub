import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowDown, ArrowUp, Plus, Trash2, Upload, Video } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { INSTRUCTOR_SIDEBAR_LINKS } from '../../config/navigation';
import { api, getApiErrorMessage } from '../../services/api';
import { Course, CourseSection } from '../../types';

export function InstructorLessonsPage() {
  const { courseId } = useParams();
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);

  const [newSectionTitle, setNewSectionTitle] = useState('');
  const [newSectionDesc, setNewSectionDesc] = useState('');

  const [activeSectionId, setActiveSectionId] = useState('');
  const [lessonTitle, setLessonTitle] = useState('');
  const [lessonDesc, setLessonDesc] = useState('');
  const [videoUrl, setVideoUrl] = useState('/uploads/videos/sample-lesson.mp4');
  const [durationSeconds, setDurationSeconds] = useState(300);
  const [resourceTitle, setResourceTitle] = useState('');
  const [resourceUrl, setResourceUrl] = useState('');
  const [isFreePreview, setIsFreePreview] = useState(false);

  const loadCourse = () => {
    api
      .get(`/instructor/courses/${courseId}`)
      .then((res) => {
        const c: Course = res.data.data.course;
        setCourse(c);
        if (c.sections && c.sections.length > 0 && !activeSectionId) {
          setActiveSectionId(c.sections[0].id);
        }
      })
      .catch((err) => toast.error(getApiErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadCourse();
  }, [courseId]);

  const handleAddSection = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post(`/instructor/courses/${courseId}/sections`, {
        title: newSectionTitle,
        description: newSectionDesc,
      });
      toast.success('Section added!');
      setNewSectionTitle('');
      setNewSectionDesc('');
      setActiveSectionId(res.data.data.section.id);
      loadCourse();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleDeleteSection = async (sectionId: string) => {
    if (!window.confirm('Delete this section and all its lessons?')) return;
    try {
      await api.delete(`/instructor/sections/${sectionId}`);
      toast.success('Section deleted.');
      loadCourse();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await api.post('/instructor/upload/videos', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setVideoUrl(res.data.data.url);
      toast.success('Video uploaded!');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleAddLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSectionId) {
      toast.error('Please create or select a section first.');
      return;
    }
    try {
      await api.post('/instructor/lessons', {
        sectionId: activeSectionId,
        title: lessonTitle,
        description: lessonDesc,
        videoUrl,
        durationSeconds: Number(durationSeconds),
        resourceTitle: resourceTitle || null,
        resourceUrl: resourceUrl || null,
        isFreePreview,
      });
      toast.success('Lesson added!');
      setLessonTitle('');
      setLessonDesc('');
      setResourceTitle('');
      setResourceUrl('');
      loadCourse();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleDeleteLesson = async (lessonId: string) => {
    try {
      await api.delete(`/instructor/lessons/${lessonId}`);
      toast.success('Lesson deleted.');
      loadCourse();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleMoveLesson = async (section: CourseSection, index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= section.lessons.length) return;
    const reordered = [...section.lessons];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIdx, 0, moved);
    try {
      await api.patch(`/instructor/sections/${section.id}/reorder-lessons`, {
        lessonIds: reordered.map((l) => l.id),
      });
      loadCourse();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <DashboardLayout
      title={`Curriculum: ${course?.title || ''}`}
      subtitle="Organize course sections, upload video lessons, and arrange lesson order."
      links={INSTRUCTOR_SIDEBAR_LINKS}
    >
      {loading || !course ? (
        <div className="h-72 animate-pulse rounded-2xl bg-[#0F172A]" />
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left: Sections & Lessons List */}
          <div className="space-y-5 lg:col-span-7">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white">Course Structure</h2>
              <Link
                to={`/instructor/courses/${course.id}/quizzes`}
                className="text-xs font-bold text-lime-400 hover:underline"
              >
                Manage Quizzes →
              </Link>
            </div>

            {course.sections?.length === 0 ? (
              <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-8 text-center text-sm text-slate-400">
                No sections yet. Add your first section on the right!
              </div>
            ) : (
              course.sections?.map((sec, sIdx) => (
                <div
                  key={sec.id}
                  className="overflow-hidden rounded-2xl border border-slate-800 bg-[#0F172A]"
                >
                  <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/60 px-5 py-3.5">
                    <div>
                      <h3 className="text-sm font-bold text-white">
                        Section {sIdx + 1}: {sec.title}
                      </h3>
                      {sec.description && (
                        <p className="text-xs text-slate-400">{sec.description}</p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteSection(sec.id)}
                      className="rounded-lg p-1.5 text-rose-400 hover:bg-rose-500/10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="divide-y divide-slate-800/70">
                    {sec.lessons.length === 0 ? (
                      <p className="px-5 py-4 text-xs text-slate-500">No lessons in this section.</p>
                    ) : (
                      sec.lessons.map((lesson, idx) => (
                        <div
                          key={lesson.id}
                          className="flex items-center justify-between gap-3 px-5 py-3"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <Video className="h-4 w-4 shrink-0 text-lime-400" />
                            <div className="min-w-0">
                              <p className="truncate text-xs font-bold text-white">
                                {idx + 1}. {lesson.title}
                              </p>
                              <p className="truncate text-[11px] text-slate-400">
                                {lesson.durationSeconds}s {lesson.isFreePreview ? '• Free Preview' : ''}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => handleMoveLesson(sec, idx, -1)}
                              className="rounded p-1 text-slate-400 hover:bg-slate-800 disabled:opacity-30"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === sec.lessons.length - 1}
                              onClick={() => handleMoveLesson(sec, idx, 1)}
                              className="rounded p-1 text-slate-400 hover:bg-slate-800 disabled:opacity-30"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteLesson(lesson.id)}
                              className="rounded p-1 text-rose-400 hover:bg-rose-500/10"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Right: Add Section & Add Lesson Forms */}
          <div className="space-y-6 lg:col-span-5">
            <form
              onSubmit={handleAddSection}
              className="space-y-3 rounded-2xl border border-slate-800 bg-[#0F172A] p-5"
            >
              <h3 className="text-sm font-bold text-white">Add Course Section</h3>
              <input
                type="text"
                required
                value={newSectionTitle}
                onChange={(e) => setNewSectionTitle(e.target.value)}
                placeholder="Section title (e.g. Module 1: Core Concepts)"
                className="w-full rounded-xl border border-slate-800 bg-[#070B14] px-3 py-2 text-xs text-white focus:border-lime-400 focus:outline-none"
              />
              <input
                type="text"
                value={newSectionDesc}
                onChange={(e) => setNewSectionDesc(e.target.value)}
                placeholder="Optional section description"
                className="w-full rounded-xl border border-slate-800 bg-[#070B14] px-3 py-2 text-xs text-white focus:border-lime-400 focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 px-4 py-2 text-xs font-bold text-lime-300 hover:bg-lime-400 hover:text-slate-950"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Section
              </button>
            </form>

            <form
              onSubmit={handleAddLesson}
              className="space-y-3 rounded-2xl border border-slate-800 bg-[#0F172A] p-5"
            >
              <h3 className="text-sm font-bold text-white">Add Video Lesson</h3>
              <div>
                <label className="mb-1 block text-[11px] text-slate-400">Target Section</label>
                <select
                  value={activeSectionId}
                  onChange={(e) => setActiveSectionId(e.target.value)}
                  className="w-full rounded-xl border border-slate-800 bg-[#070B14] px-3 py-2 text-xs text-white focus:border-lime-400 focus:outline-none"
                >
                  {course.sections?.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.title}
                    </option>
                  ))}
                </select>
              </div>

              <input
                type="text"
                required
                value={lessonTitle}
                onChange={(e) => setLessonTitle(e.target.value)}
                placeholder="Lesson title"
                className="w-full rounded-xl border border-slate-800 bg-[#070B14] px-3 py-2 text-xs text-white focus:border-lime-400 focus:outline-none"
              />

              <textarea
                rows={3}
                value={lessonDesc}
                onChange={(e) => setLessonDesc(e.target.value)}
                placeholder="Lesson summary & key takeaways"
                className="w-full rounded-xl border border-slate-800 bg-[#070B14] px-3 py-2 text-xs text-white focus:border-lime-400 focus:outline-none"
              />

              <div>
                <label className="mb-1 block text-[11px] text-slate-400">
                  Video URL or Upload MP4/WebM
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={videoUrl}
                    onChange={(e) => setVideoUrl(e.target.value)}
                    className="flex-1 rounded-xl border border-slate-800 bg-[#070B14] px-3 py-2 text-xs text-white focus:border-lime-400 focus:outline-none"
                  />
                  <label className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-lime-300">
                    <Upload className="h-3.5 w-3.5" />
                    Upload
                    <input
                      type="file"
                      accept="video/mp4,video/webm,video/ogg"
                      onChange={handleVideoUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">
                    Duration (seconds)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={durationSeconds}
                    onChange={(e) => setDurationSeconds(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-800 bg-[#070B14] px-3 py-2 text-xs text-white focus:border-lime-400 focus:outline-none"
                  />
                </div>
                <label className="flex items-center gap-2 pt-5 text-xs text-slate-300">
                  <input
                    type="checkbox"
                    checked={isFreePreview}
                    onChange={(e) => setIsFreePreview(e.target.checked)}
                    className="accent-lime-400"
                  />
                  Free Preview
                </label>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={resourceTitle}
                  onChange={(e) => setResourceTitle(e.target.value)}
                  placeholder="Resource label (optional)"
                  className="rounded-xl border border-slate-800 bg-[#070B14] px-3 py-2 text-xs text-white focus:border-lime-400 focus:outline-none"
                />
                <input
                  type="text"
                  value={resourceUrl}
                  onChange={(e) => setResourceUrl(e.target.value)}
                  placeholder="Resource URL (optional)"
                  className="rounded-xl border border-slate-800 bg-[#070B14] px-3 py-2 text-xs text-white focus:border-lime-400 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-lime-400 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-lime-300"
              >
                Add Lesson to Section
              </button>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
