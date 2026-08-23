import { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { Search, ChevronRight, BookOpen, AlertCircle, Filter, ArrowUpDown } from 'lucide-react';

export default function CourseListPage() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('title-asc');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const fetchCourses = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/courses?search=${search}&page=${page}&size=6`);
      setCourses(res.data.content || []);
      setTotalPages(res.data.totalPages || 0);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch course catalog.');
    } finally {
      setLoading(false);
    }
  }, [search, page]);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  // Extract unique categories dynamically from current course list
  const availableCategories = useMemo(() => {
    const cats = courses.map((c) => c.category).filter(Boolean);
    return ['ALL', ...Array.from(new Set(cats))];
  }, [courses]);

  // Apply Category Filter & Sorting
  const processedCourses = useMemo(() => {
    return courses
      .filter((course) => {
        if (categoryFilter === 'ALL') return true;
        return course.category?.toUpperCase() === categoryFilter.toUpperCase();
      })
      .sort((a, b) => {
        if (sortBy === 'title-asc') {
          return (a.title || '').localeCompare(b.title || '');
        }
        if (sortBy === 'title-desc') {
          return (b.title || '').localeCompare(a.title || '');
        }
        if (sortBy === 'capacity-asc') {
          return (a.capacity || 0) - (b.capacity || 0);
        }
        if (sortBy === 'capacity-desc') {
          return (b.capacity || 0) - (a.capacity || 0);
        }
        return 0;
      });
  }, [courses, categoryFilter, sortBy]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header & Controls Section */}
      <div className="flex flex-col gap-6 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Course Catalog</h1>
          <p className="text-sm text-slate-500 mt-1">Explore available subjects and enrol directly.</p>
        </div>

        {/* Search, Filter, and Sort Controls */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Search Control */}
          <div className="relative">
            <Search className="absolute left-3.5 top-3 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Search by title or code..."
              className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl bg-white text-sm focus:outline-none focus:border-blue-500 shadow-xs"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(0);
              }}
            />
          </div>

          {/* Category Filter */}
          <div className="relative">
            <Filter className="absolute left-3.5 top-3 text-slate-400 pointer-events-none" size={18} />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl bg-white text-sm font-medium text-slate-700 focus:outline-none focus:border-blue-500 appearance-none shadow-xs cursor-pointer"
            >
              {availableCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'ALL' ? 'All Categories' : cat}
                </option>
              ))}
            </select>
          </div>

          {/* Sort Dropdown */}
          <div className="relative">
            <ArrowUpDown className="absolute left-3.5 top-3 text-slate-400 pointer-events-none" size={18} />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl bg-white text-sm font-medium text-slate-700 focus:outline-none focus:border-blue-500 appearance-none shadow-xs cursor-pointer"
            >
              <option value="title-asc">Sort: Title (A - Z)</option>
              <option value="title-desc">Sort: Title (Z - A)</option>
              <option value="capacity-desc">Sort: Capacity (High to Low)</option>
              <option value="capacity-asc">Sort: Capacity (Low to High)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="flex items-center gap-2 bg-red-50 text-red-600 p-4 rounded-xl text-sm border border-red-200 font-medium mb-6">
          <AlertCircle size={18} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Loading State */}
      {loading ? (
        <LoadingSpinner message="Fetching courses..." />
      ) : processedCourses.length === 0 ? (
        /* Empty State */
        <EmptyState title="No courses found" description="Try refining your search query or category filter." />
      ) : (
        /* Course Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {processedCourses.map((course) => (
            <div key={course.id || course._id} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs flex flex-col justify-between hover:shadow-md transition">
              <div>
                <div className="flex justify-between items-start mb-3">
                  <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg uppercase">{course.category}</span>
                  <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2 py-1 rounded-lg">{course.code}</span>
                </div>
                <h3 className="text-lg font-bold text-slate-800 mb-2">{course.title}</h3>
                <p className="text-slate-600 text-sm line-clamp-3 mb-4">{course.description}</p>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500 flex items-center gap-1">
                  <BookOpen size={14} /> Cap: {course.capacity}
                </span>
                <Link
                  to={`/courses/${course.id || course._id}`}
                  className="flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-800 transition"
                >
                  View Details <ChevronRight size={16} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {!loading && totalPages > 1 && (
        <div className="flex justify-center items-center gap-4">
          <button
            disabled={page === 0}
            onClick={() => setPage((p) => p - 1)}
            className="px-4 py-2 border border-slate-200 rounded-xl bg-white disabled:opacity-50 text-sm font-semibold hover:bg-slate-50"
          >
            Previous
          </button>
          <span className="text-sm font-medium text-slate-600">Page {page + 1} of {totalPages}</span>
          <button
            disabled={page >= totalPages - 1}
            onClick={() => setPage((p) => p + 1)}
            className="px-4 py-2 border border-slate-200 rounded-xl bg-white disabled:opacity-50 text-sm font-semibold hover:bg-slate-50"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}