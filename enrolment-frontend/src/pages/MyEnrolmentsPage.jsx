import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { BookOpen, Calendar, Trash2, AlertCircle, CheckCircle2, ChevronRight, Loader2 } from 'lucide-react';

export default function MyEnrolmentsPage() {
  const [enrolments, setEnrolments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');
  const [droppingId, setDroppingId] = useState(null);

  const fetchMyEnrolments = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/enrolments/my-courses');
      const rawEnrolments = res.data || [];

      // Fetch full course details for each enrolment record
      const enrichedEnrolments = await Promise.all(
        rawEnrolments.map(async (record) => {
          try {
            const courseRes = await api.get(`/courses/${record.courseId}`);
            return { ...record, course: courseRes.data };
          } catch {
            return record; // Fallback if course endpoint fails
          }
        })
      );

      setEnrolments(enrichedEnrolments);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load your enrolment records.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMyEnrolments();
  }, [fetchMyEnrolments]);

  const handleDropCourse = async (record) => {
    if (!window.confirm('Are you sure you want to drop this course?')) return;

    // Use MongoDB ID or courseId
    const enrolmentId = record.id || record._id;
    const courseId = record.courseId || record.course?.id || record.course?._id;

    setDroppingId(enrolmentId);
    setError('');
    setActionSuccess('');

    try {
      // Hits your Java @PostMapping("/drop") endpoint
      await api.post('/enrolments/drop', { courseId });
      
      setActionSuccess('Successfully dropped the course.');
      setEnrolments((prev) => prev.filter((item) => (item.id || item._id) !== enrolmentId));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to drop course.');
    } finally {
      setDroppingId(null);
    }
  };

  // Helper to format any date key returned by backend
  const formatDate = (record) => {
    const rawDate = record.enrolledAt || record.createdAt || record.enrolmentDate || record.timestamp;
    if (!rawDate) return 'N/A';
    const parsed = new Date(rawDate);
    return isNaN(parsed.getTime()) ? 'N/A' : parsed.toLocaleDateString();
  };

  if (loading) return <LoadingSpinner message="Fetching your enrolled courses..." />;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800">My Enrolled Courses</h1>
        <p className="text-sm text-slate-500 mt-1">
          View your active course registrations and manage your academic load.
        </p>
      </div>

      {/* Notifications */}
      {actionSuccess && (
        <div className="flex items-center gap-2 bg-emerald-50 text-emerald-700 p-4 rounded-xl text-sm border border-emerald-200 font-medium mb-6">
          <CheckCircle2 size={18} className="shrink-0" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 bg-red-50 text-red-600 p-4 rounded-xl text-sm border border-red-200 font-medium mb-6">
          <AlertCircle size={18} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Content */}
      {enrolments.length === 0 ? (
        <EmptyState
          title="No Enrolments Found"
          description="You haven't enrolled in any courses yet. Browse our course catalog to get started."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {enrolments.map((record) => {
            const idKey = record.id || record._id;
            const courseData = record.course || {};
            const courseId = courseData.id || courseData._id || record.courseId;

            return (
              <div
                key={idKey}
                className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs flex flex-col justify-between hover:shadow-md transition"
              >
                <div>
                  <div className="flex justify-between items-start mb-3">
                    <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg uppercase">
                      {courseData.category || 'General'}
                    </span>
                    <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2 py-1 rounded-lg">
                      {courseData.code || 'COURSE'}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-slate-800 mb-2">
                    {courseData.title || `Course ID: ${record.courseId || 'N/A'}`}
                  </h3>
                  <p className="text-slate-600 text-sm line-clamp-2 mb-4">
                    {courseData.description || 'No description available for this enrollment.'}
                  </p>
                  
                  <div className="flex items-center gap-2 text-xs text-slate-500 mb-4">
                    <Calendar size={14} /> Enrolled on: {formatDate(record)}
                  </div>
                </div>

                {/* Actions Footer */}
                <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                  <Link
                    to={`/courses/${courseId}`}
                    className="flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-800 transition"
                  >
                    View Details <ChevronRight size={16} />
                  </Link>

                  <button
                    onClick={() => handleDropCourse(record)}
                    disabled={droppingId === idKey}
                    className="flex items-center gap-1.5 text-xs font-bold text-red-600 hover:bg-red-50 border border-red-200 px-3 py-1.5 rounded-lg transition disabled:opacity-50"
                  >
                    {droppingId === idKey ? (
                      <>
                        <Loader2 size={14} className="animate-spin" /> Dropping...
                      </>
                    ) : (
                      <>
                        <Trash2 size={14} /> Drop Course
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}