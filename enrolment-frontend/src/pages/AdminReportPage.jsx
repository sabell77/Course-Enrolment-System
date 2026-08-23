import { useState, useEffect } from 'react';
import api from '../api/axios';
import LoadingSpinner from '../components/LoadingSpinner';
import { Award, Users, BookOpen, BarChart3, TrendingUp } from 'lucide-react';

export default function AdminReportPage() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchPopularityReport = async () => {
      try {
        const res = await api.get('/admin/reports/popular-courses');
        setCourses(res.data || []);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load popular courses report.');
      } finally {
        setLoading(false);
      }
    };

    fetchPopularityReport();
  }, []);

  if (loading) return <LoadingSpinner message="Generating course popularity report..." />;

  // Quick calculations for top statistics
  const totalEnrolments = courses.reduce((acc, c) => acc + (c.totalEnrolled || 0), 0);
  const totalCapacity = courses.reduce((acc, c) => acc + (c.capacity || 0), 0);
  const topCourse = courses[0]; // First item as API sorts descending by popularity

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800">Course Popularity Report</h1>
        <p className="text-sm text-slate-500 mt-1">
          Aggregated enrolment metrics generated via MongoDB pipeline aggregation.
        </p>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-xl text-sm mb-6 border border-red-200">
          {error}
        </div>
      )}

      {/* Analytics KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="p-3.5 bg-blue-50 text-blue-600 rounded-xl">
            <Users size={24} />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Total System Enrolments</p>
            <h3 className="text-2xl font-black text-slate-800 mt-0.5">{totalEnrolments}</h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="p-3.5 bg-emerald-50 text-emerald-600 rounded-xl">
            <TrendingUp size={24} />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Overall Fill Rate</p>
            <h3 className="text-2xl font-black text-slate-800 mt-0.5">
              {totalCapacity > 0 ? ((totalEnrolments / totalCapacity) * 100).toFixed(1) : 0}%
            </h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="p-3.5 bg-amber-50 text-amber-600 rounded-xl">
            <Award size={24} />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Most Popular Course</p>
            <h3 className="text-base font-bold text-slate-800 truncate max-w-[180px] mt-0.5">
              {topCourse ? `${topCourse.code} - ${topCourse.title}` : 'N/A'}
            </h3>
          </div>
        </div>
      </div>

      {/* Popularity Ranking Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <h2 className="font-bold text-slate-800 flex items-center gap-2">
            <BarChart3 size={18} className="text-blue-600" /> Popularity Rankings
          </h2>
          <span className="text-xs font-semibold text-slate-400">Sorted by Enrolments</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-xs font-bold">
              <tr>
                <th className="px-6 py-4 w-16">Rank</th>
                <th className="px-6 py-4">Course Code</th>
                <th className="px-6 py-4">Title</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Enrolled / Capacity</th>
                <th className="px-6 py-4">Capacity Gauge</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {courses.length > 0 ? (
                courses.map((course, index) => {
                  const fillPercentage = course.capacity > 0 
                    ? Math.min(((course.totalEnrolled / course.capacity) * 100), 100) 
                    : 0;

                  return (
                    <tr key={course.id || index} className="hover:bg-slate-50/50 transition">
                      <td className="px-6 py-4 font-black text-slate-400">#{index + 1}</td>
                      <td className="px-6 py-4 font-bold text-slate-800">{course.code}</td>
                      <td className="px-6 py-4 font-medium text-slate-700">{course.title}</td>
                      <td className="px-6 py-4">
                        <span className="bg-blue-50 text-blue-700 text-xs font-bold px-2.5 py-1 rounded-md">
                          {course.category || 'General'}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-semibold text-slate-700">
                        {course.totalEnrolled} / {course.capacity}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-28 bg-slate-100 rounded-full h-2 overflow-hidden">
                            <div
                              className="bg-blue-600 h-full rounded-full transition-all duration-300"
                              style={{ width: `${fillPercentage}%` }}
                            />
                          </div>
                          <span className="text-xs font-bold text-slate-600">
                            {fillPercentage.toFixed(0)}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                    No course aggregation data available.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}