import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { Navbar } from '../../components/Navbar';
import { Footer } from '../../components/Footer';
import { CourseCard } from '../../components/CourseCard';
import { api } from '../../services/api';
import { Category, Course } from '../../types';

interface PublicInstructor {
  id: string;
  firstName: string;
  lastName: string;
}

export function CoursesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [courses, setCourses] = useState<Course[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [instructors, setInstructors] = useState<PublicInstructor[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalPages, setTotalPages] = useState(1);

  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || '';
  const difficulty = searchParams.get('difficulty') || '';
  const instructorId = searchParams.get('instructorId') || '';
  const sort = searchParams.get('sort') || 'popular';
  const page = Number(searchParams.get('page') || 1);

  const [searchInput, setSearchInput] = useState(search);

  useEffect(() => {
    Promise.all([api.get('/public/categories'), api.get('/public/instructors')]).then(
      ([catRes, instRes]) => {
        setCategories(catRes.data.data.categories);
        setInstructors(instRes.data.data.instructors);
      },
    );
  }, []);

  useEffect(() => {
    setLoading(true);
    api
      .get('/public/courses', {
        params: { search, category, difficulty, instructorId, sort, page, limit: 9 },
      })
      .then((res) => {
        setCourses(res.data.data.courses);
        setTotalPages(res.data.data.pagination.totalPages || 1);
      })
      .finally(() => setLoading(false));
  }, [search, category, difficulty, instructorId, sort, page]);

  const updateFilter = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    next.set('page', '1');
    setSearchParams(next);
  };

  const clearFilters = () => {
    setSearchInput('');
    setSearchParams({});
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateFilter('search', searchInput.trim());
  };

  return (
    <div className="min-h-screen bg-[#070B14] text-slate-100">
      <Navbar />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 border-b border-slate-800 pb-8 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-lime-400">
              Course Catalog
            </p>
            <h1 className="mt-2 text-3xl font-extrabold text-white">Explore Courses</h1>
            <p className="mt-2 text-sm text-slate-400">
              Browse approved, production-grade courses across cloud, web, security, and AI.
            </p>
          </div>

          <form onSubmit={handleSearchSubmit} className="flex w-full gap-2 md:w-96">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search by course title or topic..."
                className="w-full rounded-xl border border-slate-800 bg-[#0F172A] py-2.5 pl-10 pr-3 text-sm text-white placeholder-slate-500 focus:border-lime-400 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-lime-400 px-4 py-2.5 text-sm font-bold text-slate-950 hover:bg-lime-300"
            >
              Search
            </button>
          </form>
        </div>

        {/* Filters Toolbar */}
        <div className="mt-6 flex flex-wrap items-center gap-3 rounded-2xl border border-slate-800 bg-[#0B1120] p-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
            <SlidersHorizontal className="h-4 w-4 text-lime-400" />
            Filters:
          </div>

          <select
            value={category}
            onChange={(e) => updateFilter('category', e.target.value)}
            className="rounded-xl border border-slate-800 bg-[#0F172A] px-3 py-2 text-xs font-medium text-slate-200 focus:border-lime-400 focus:outline-none"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={difficulty}
            onChange={(e) => updateFilter('difficulty', e.target.value)}
            className="rounded-xl border border-slate-800 bg-[#0F172A] px-3 py-2 text-xs font-medium text-slate-200 focus:border-lime-400 focus:outline-none"
          >
            <option value="">All Difficulties</option>
            <option value="BEGINNER">Beginner</option>
            <option value="INTERMEDIATE">Intermediate</option>
            <option value="ADVANCED">Advanced</option>
          </select>

          <select
            value={instructorId}
            onChange={(e) => updateFilter('instructorId', e.target.value)}
            className="rounded-xl border border-slate-800 bg-[#0F172A] px-3 py-2 text-xs font-medium text-slate-200 focus:border-lime-400 focus:outline-none"
          >
            <option value="">All Instructors</option>
            {instructors.map((inst) => (
              <option key={inst.id} value={inst.id}>
                {inst.firstName} {inst.lastName}
              </option>
            ))}
          </select>

          <select
            value={sort}
            onChange={(e) => updateFilter('sort', e.target.value)}
            className="ml-auto rounded-xl border border-slate-800 bg-[#0F172A] px-3 py-2 text-xs font-medium text-slate-200 focus:border-lime-400 focus:outline-none"
          >
            <option value="popular">Most Popular</option>
            <option value="latest">Latest Courses</option>
            <option value="rating">Highest Rated</option>
          </select>

          {(search || category || difficulty || instructorId) && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-700 px-3 py-2 text-xs font-semibold text-slate-300 hover:border-rose-400/50 hover:text-rose-300"
            >
              <X className="h-3.5 w-3.5" />
              Reset
            </button>
          )}
        </div>

        {/* Courses Grid */}
        {loading ? (
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-80 animate-pulse rounded-2xl border border-slate-800 bg-[#0F172A]"
              />
            ))}
          </div>
        ) : courses.length === 0 ? (
          <div className="mt-12 rounded-2xl border border-slate-800 bg-[#0F172A] p-12 text-center">
            <h3 className="text-lg font-bold text-white">No courses match your filters</h3>
            <p className="mt-2 text-sm text-slate-400">
              Try adjusting your search keywords or clearing active filters.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-5 rounded-xl bg-lime-400 px-5 py-2.5 text-xs font-bold text-slate-950"
            >
              Show All Courses
            </button>
          </div>
        ) : (
          <>
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {courses.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="mt-10 flex justify-center gap-2">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => updateFilter('page', String(p))}
                    className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                      page === p
                        ? 'bg-lime-400 text-slate-950'
                        : 'border border-slate-800 bg-[#0F172A] text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      <Footer />
    </div>
  );
}
