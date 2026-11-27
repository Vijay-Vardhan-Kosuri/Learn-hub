import { Link } from 'react-router-dom';
import { Clock, Star, Users, BookOpen, ArrowRight } from 'lucide-react';
import { Course } from '../types';

const difficultyBadge: Record<string, string> = {
  BEGINNER: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  INTERMEDIATE: 'bg-amber-400/15 text-amber-300 border-amber-400/30',
  ADVANCED: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
};

export function formatDuration(minutes: number): string {
  if (!minutes || minutes <= 0) return 'Self-paced';
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs === 0) return `${mins}m`;
  return mins > 0 ? `${hrs}h ${mins}m` : `${hrs}h`;
}

export function CourseCard({
  course,
  onEnroll,
  enrolling,
}: {
  course: Course;
  onEnroll?: (courseId: string) => void;
  enrolling?: boolean;
}) {
  const thumb = course.thumbnailUrl || '/uploads/thumbnails/cloud-k8s.svg';

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-slate-800/90 bg-[#0F172A]/90 shadow-xl transition-all duration-300 hover:-translate-y-1 hover:border-lime-400/40 hover:shadow-lime-500/10">
      <Link to={`/courses/${course.id}`} className="relative aspect-video overflow-hidden bg-slate-900">
        <img
          src={thumb}
          alt={course.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3 flex items-center gap-2">
          <span
            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide backdrop-blur-md ${
              difficultyBadge[course.difficulty] || difficultyBadge.BEGINNER
            }`}
          >
            {course.difficulty}
          </span>
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="font-semibold text-lime-400">{course.category?.name}</span>
          <span className="inline-flex items-center gap-1 font-semibold text-amber-300">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            {course.ratingAvg?.toFixed(1) || '4.8'}
          </span>
        </div>

        <Link to={`/courses/${course.id}`}>
          <h3 className="line-clamp-2 text-lg font-bold text-white transition-colors group-hover:text-lime-300">
            {course.title}
          </h3>
        </Link>

        <p className="mt-2 line-clamp-2 text-sm text-slate-400">
          {course.subtitle || course.description}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-slate-500" />
            {formatDuration(course.durationMinutes)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <BookOpen className="h-3.5 w-3.5 text-slate-500" />
            {course.lessonCount ?? course.lessonsCount ?? 0} lessons
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 text-slate-500" />
            {course.enrollmentCount ?? course.enrollmentsCount ?? 0} learners
          </span>
        </div>

        <div className="mt-auto pt-5">
          <div className="flex items-center justify-between border-t border-slate-800/80 pt-4">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-800 text-xs font-bold text-lime-400">
                {course.instructor?.firstName?.[0]}
                {course.instructor?.lastName?.[0]}
              </div>
              <span className="text-xs font-medium text-slate-300">
                {course.instructor?.firstName} {course.instructor?.lastName}
              </span>
            </div>

            {onEnroll ? (
              <button
                type="button"
                disabled={enrolling}
                onClick={() => onEnroll(course.id)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-lime-400 px-3.5 py-2 text-xs font-bold text-slate-950 transition hover:bg-lime-300 disabled:opacity-50"
              >
                Enroll
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            ) : (
              <Link
                to={`/courses/${course.id}`}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-lime-400 hover:text-slate-950"
              >
                Explore
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
