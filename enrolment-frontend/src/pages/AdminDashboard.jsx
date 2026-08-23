import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import LoadingSpinner from '../components/LoadingSpinner';
import { BookOpen, Users, Award, ArrowUpRight, Plus, ShieldCheck } from 'lucide-react';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalCourses: 0,
    totalEnrolments: 0,
    averageCapacity: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const res = await api.get('/courses?size=100');
        const courses = res.data.content || [];

        const totalCourses = courses.length;
        const totalEnrolments = courses.reduce((sum, c) => sum + (c.enrolledCount || 0), 0);
        const totalCapacity = courses.reduce((sum, c) => sum + (c.capacity || 0), 0);
        const averageCapacity = totalCapacity > 0 ? Math.round((totalEnrolments / totalCapacity) * 100) : 0;

        setStats({
          totalCourses,
          totalEnrolments,
          averageCapacity,
        });
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load dashboard metrics.');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) return <LoadingSpinner message="Loading system metrics..." />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-blue-600 uppercase tracking-wider mb-1">
            <ShieldCheck size={16} /> Admin Portal
          </div>
          <h1 className="text-2xl font-bold text-slate-800">System Overview</h1>
        </div>

        <Link
          to="/admin/courses"
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-4 py-2.5 rounded-xl shadow-xs transition flex items-center gap-2 text-sm shrink-0"
        >
          <Plus size={18} /> Manage Courses
        </Link>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-xl text-sm border border-red-200 font-medium mb-6">
          {error}
        </div>
      )}

      {/* Metrics Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
        
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold text-slate-500 uppercase">Active Courses</span>
            <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl">
              <BookOpen size={20} />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-slate-900">{stats.totalCourses}</div>
          <p className="text-xs text-slate-500 mt-2">Courses available in the catalog</p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold text-slate-500 uppercase">Total Enrolments</span>
            <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl">
              <Users size={20} />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-slate-900">{stats.totalEnrolments}</div>
          <p className="text-xs text-slate-500 mt-2">Active student course registrations</p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold text-slate-500 uppercase">Capacity Filled</span>
            <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl">
              <Award size={20} />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-slate-900">{stats.averageCapacity}%</div>
          <p className="text-xs text-slate-500 mt-2">Overall seat utilization rate</p>
        </div>

      </div>

      {/* Quick Navigation Panel */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <h2 className="text-lg font-bold text-slate-800 mb-4">Quick Management Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link
            to="/admin/courses"
            className="flex items-center justify-between p-4 rounded-xl border border-slate-200 hover:border-blue-500 hover:bg-blue-50/50 transition group"
          >
            <div>
              <div className="font-bold text-slate-800 group-hover:text-blue-600 transition">Course Management</div>
              <div className="text-xs text-slate-500">Create, edit, or remove catalog offerings</div>
            </div>
            <ArrowUpRight size={20} className="text-slate-400 group-hover:text-blue-600 transition" />
          </Link>

          <Link
            to="/courses"
            className="flex items-center justify-between p-4 rounded-xl border border-slate-200 hover:border-blue-500 hover:bg-blue-50/50 transition group"
          >
            <div>
              <div className="font-bold text-slate-800 group-hover:text-blue-600 transition">Student Catalog Preview</div>
              <div className="text-xs text-slate-500">View courses as they appear to enrolled students</div>
            </div>
            <ArrowUpRight size={20} className="text-slate-400 group-hover:text-blue-600 transition" />
          </Link>
        </div>
      </div>

    </div>
  );
}