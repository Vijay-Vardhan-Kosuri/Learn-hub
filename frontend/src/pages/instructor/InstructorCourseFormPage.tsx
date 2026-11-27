import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Megaphone, Upload } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { INSTRUCTOR_SIDEBAR_LINKS } from '../../config/navigation';
import { api, getApiErrorMessage } from '../../services/api';
import { Category } from '../../types';

export function InstructorCourseFormPage() {
  const { courseId } = useParams();
  const isEdit = Boolean(courseId);
  const navigate = useNavigate();

  const [categories, setCategories] = useState<Category[]>([]);
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [difficulty, setDifficulty] = useState<'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED'>('BEGINNER');
  const [durationMinutes, setDurationMinutes] = useState(120);
  const [passingGradePercent, setPassingGradePercent] = useState(70);
  const [thumbnailUrl, setThumbnailUrl] = useState('/uploads/thumbnails/cloud-k8s.svg');
  const [objectivesText, setObjectivesText] = useState('');
  const [prerequisitesText, setPrerequisitesText] = useState('');
  const [saving, setSaving] = useState(false);

  const [annTitle, setAnnTitle] = useState('');
  const [annMessage, setAnnMessage] = useState('');

  useEffect(() => {
    api.get('/public/categories').then((res) => {
      const cats = res.data.data.categories;
      setCategories(cats);
      if (!isEdit && cats.length > 0) {
        setCategoryId(cats[0].id);
      }
    });

    if (isEdit && courseId) {
      api
        .get(`/instructor/courses/${courseId}`)
        .then((res) => {
          const c = res.data.data.course;
          setTitle(c.title);
          setSubtitle(c.subtitle || '');
          setDescription(c.description);
          setCategoryId(c.categoryId);
          setDifficulty(c.difficulty);
          setDurationMinutes(c.durationMinutes);
          setPassingGradePercent(c.passingGradePercent);
          setThumbnailUrl(c.thumbnailUrl || '/uploads/thumbnails/cloud-k8s.svg');
          setObjectivesText((c.learningObjectives || []).join('\n'));
          setPrerequisitesText((c.prerequisites || []).join('\n'));
        })
        .catch((err) => toast.error(getApiErrorMessage(err)));
    }
  }, [isEdit, courseId]);

  const handleThumbnailUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await api.post('/instructor/upload/thumbnails', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setThumbnailUrl(res.data.data.url);
      toast.success('Thumbnail uploaded!');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      title,
      subtitle,
      description,
      categoryId,
      difficulty,
      durationMinutes: Number(durationMinutes),
      passingGradePercent: Number(passingGradePercent),
      thumbnailUrl,
      learningObjectives: objectivesText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      prerequisites: prerequisitesText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
    };

    try {
      if (isEdit) {
        await api.patch(`/instructor/courses/${courseId}`, payload);
        toast.success('Course updated!');
      } else {
        const res = await api.post('/instructor/courses', payload);
        toast.success('Course created! Now add sections and lessons.');
        navigate(`/instructor/courses/${res.data.data.course.id}/lessons`);
        return;
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handlePostAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseId) return;
    try {
      await api.post(`/instructor/courses/${courseId}/announcements`, {
        title: annTitle,
        message: annMessage,
      });
      toast.success('Announcement sent to enrolled students!');
      setAnnTitle('');
      setAnnMessage('');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <DashboardLayout
      title={isEdit ? 'Edit Course' : 'Create New Course'}
      subtitle="Define course details, objectives, and thumbnail."
      links={INSTRUCTOR_SIDEBAR_LINKS}
    >
      <div className="mx-auto max-w-4xl space-y-8">
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl border border-slate-800 bg-[#0F172A] p-6 sm:p-8"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-slate-400">
                Course Title *
              </label>
              <input
                type="text"
                required
                minLength={4}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Cloud Security Architecture with Kubernetes"
                className="w-full rounded-xl border border-slate-800 bg-[#070B14] px-4 py-2.5 text-sm text-white focus:border-lime-400 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-slate-400">
                Subtitle
              </label>
              <input
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="Concise one-line value proposition"
                className="w-full rounded-xl border border-slate-800 bg-[#070B14] px-4 py-2.5 text-sm text-white focus:border-lime-400 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-slate-400">
                Full Description *
              </label>
              <textarea
                rows={4}
                required
                minLength={20}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-[#070B14] px-4 py-2.5 text-sm text-white focus:border-lime-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-400">Category</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-[#070B14] px-3 py-2.5 text-sm text-white focus:border-lime-400 focus:outline-none"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-400">
                Difficulty Level
              </label>
              <select
                value={difficulty}
                onChange={(e) =>
                  setDifficulty(e.target.value as 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED')
                }
                className="w-full rounded-xl border border-slate-800 bg-[#070B14] px-3 py-2.5 text-sm text-white focus:border-lime-400 focus:outline-none"
              >
                <option value="BEGINNER">Beginner</option>
                <option value="INTERMEDIATE">Intermediate</option>
                <option value="ADVANCED">Advanced</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-400">
                Duration (Minutes)
              </label>
              <input
                type="number"
                min={0}
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-800 bg-[#070B14] px-3 py-2.5 text-sm text-white focus:border-lime-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-400">
                Passing Grade (%)
              </label>
              <input
                type="number"
                min={10}
                max={100}
                value={passingGradePercent}
                onChange={(e) => setPassingGradePercent(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-800 bg-[#070B14] px-3 py-2.5 text-sm text-white focus:border-lime-400 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-slate-400">
                Course Thumbnail
              </label>
              <div className="flex flex-wrap items-center gap-4">
                <input
                  type="text"
                  value={thumbnailUrl}
                  onChange={(e) => setThumbnailUrl(e.target.value)}
                  className="flex-1 rounded-xl border border-slate-800 bg-[#070B14] px-3 py-2.5 text-xs text-white focus:border-lime-400 focus:outline-none"
                />
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-xs font-bold text-lime-300 hover:border-lime-400">
                  <Upload className="h-4 w-4" />
                  Upload Image
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleThumbnailUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-400">
                Learning Objectives (One per line)
              </label>
              <textarea
                rows={4}
                value={objectivesText}
                onChange={(e) => setObjectivesText(e.target.value)}
                placeholder="Build production Kubernetes clusters&#10;Secure cluster RBAC"
                className="w-full rounded-xl border border-slate-800 bg-[#070B14] px-3 py-2.5 text-xs text-white focus:border-lime-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-400">
                Prerequisites (One per line)
              </label>
              <textarea
                rows={4}
                value={prerequisitesText}
                onChange={(e) => setPrerequisitesText(e.target.value)}
                placeholder="Basic Linux CLI familiarity"
                className="w-full rounded-xl border border-slate-800 bg-[#070B14] px-3 py-2.5 text-xs text-white focus:border-lime-400 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('/instructor/courses')}
              className="rounded-xl border border-slate-700 px-5 py-2.5 text-xs font-semibold text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-lime-400 px-6 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-lime-300 disabled:opacity-60"
            >
              {saving ? 'Saving...' : isEdit ? 'Save Course Changes' : 'Create Course & Continue'}
            </button>
          </div>
        </form>

        {isEdit && (
          <form
            onSubmit={handlePostAnnouncement}
            className="space-y-4 rounded-2xl border border-slate-800 bg-[#0F172A] p-6"
          >
            <h3 className="flex items-center gap-2 text-base font-bold text-white">
              <Megaphone className="h-5 w-5 text-amber-300" />
              Send Course Announcement
            </h3>
            <input
              type="text"
              required
              value={annTitle}
              onChange={(e) => setAnnTitle(e.target.value)}
              placeholder="Announcement title"
              className="w-full rounded-xl border border-slate-800 bg-[#070B14] px-4 py-2.5 text-sm text-white focus:border-lime-400 focus:outline-none"
            />
            <textarea
              rows={3}
              required
              value={annMessage}
              onChange={(e) => setAnnMessage(e.target.value)}
              placeholder="Message to all enrolled students..."
              className="w-full rounded-xl border border-slate-800 bg-[#070B14] px-4 py-2.5 text-sm text-white focus:border-lime-400 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-xl border border-amber-400/40 bg-amber-400/15 px-5 py-2.5 text-xs font-bold text-amber-300 hover:bg-amber-400 hover:text-slate-950"
            >
              Publish Announcement
            </button>
          </form>
        )}
      </div>
    </DashboardLayout>
  );
}
