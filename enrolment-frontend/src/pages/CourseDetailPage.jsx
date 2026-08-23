import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import LoadingSpinner from '../components/LoadingSpinner';
import { 
  ArrowLeft, BookOpen, Users, Calendar, AlertCircle, 
  CheckCircle2, Loader2, Sparkles, Clock, MapPin 
} from 'lucide-react';

const parseSchedule = (scheduleStr) => {
  if (!scheduleStr) return [{ day: '', time: 'Schedule Not Specified' }];

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const regex = new RegExp(`(${days.join('|')})`, 'g');

  const parts = scheduleStr.split(regex).filter(Boolean);
  const result = [];

  for (let i = 0; i < parts.length; i += 2) {
    if (parts[i] && parts[i + 1]) {
      result.push({
        day: parts[i].trim(),
        time: parts[i + 1].trim()
      });
    }
  }

  return result.length > 0 ? result : [{ day: '', time: scheduleStr }];
};

export default function CourseDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const role = localStorage.getItem('role');

  const fetchCourse = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/courses/${id}`);
      setCourse(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load course details.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchCourse();
  }, [fetchCourse]);

  const handleEnrol = async () => {
    setEnrolling(true);
    setError('');
    setSuccessMsg('');

    const targetCourseId = course?.id || course?._id || id;

    try {
      await api.post('/enrolments/enrol', { courseId: targetCourseId });
      
      setSuccessMsg('Successfully enrolled in this course!');
      fetchCourse();
    } catch (err) {
      console.error('Enrolment error:', err.response || err);
      setError(
        err.response?.data?.message || 
        err.response?.data?.error || 
        'Enrolment failed. Please try again.'
      );
    } finally {
      setEnrolling(false);
    }
  };

  if (loading) return <LoadingSpinner message="Fetching course details..." />;

  if (error && !course) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="bg-red-50 text-red-600 p-6 rounded-2xl border border-red-200 flex items-center gap-3">
          <AlertCircle size={24} />
          <div>
            <h3 className="font-bold text-lg">Error Loading Course</h3>
            <p className="text-sm">{error}</p>
          </div>
        </div>
        <Link to="/courses" className="inline-flex items-center gap-2 mt-6 text-blue-600 font-semibold hover:underline">
          <ArrowLeft size={18} /> Back to Catalog
        </Link>
      </div>
    );
  }

  const isFull = course?.enrolledCount >= course?.capacity;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      
      {/* Back Button */}
      <button
        onClick={() => navigate('/courses')}
        className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-800 transition text-sm font-semibold mb-6 cursor-pointer"
      >
        <ArrowLeft size={18} /> Back to Courses
      </button>

      {/* Success Banner */}
      {successMsg && (
        <div className="flex items-center justify-between bg-emerald-50 text-emerald-700 p-4 rounded-2xl border border-emerald-200 text-sm font-medium mb-6">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={20} className="shrink-0" />
            <span>{successMsg}</span>
          </div>
          <button 
            onClick={() => navigate('/my-records')} 
            className="bg-emerald-600 text-white px-3 py-1.5 rounded-xl font-bold hover:bg-emerald-700 transition"
          >
            View My Records
          </button>
        </div>
      )}

      {/* Action Error Banner */}
      {error && (
        <div className="flex items-center gap-2 bg-red-50 text-red-600 p-4 rounded-2xl text-sm border border-red-200 font-medium mb-6">
          <AlertCircle size={18} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Details Card */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        
        {/* Banner */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-8 text-white">
          <div className="flex flex-wrap gap-2 mb-3">
            <span className="bg-white/20 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide">
              {course.category || 'General'}
            </span>
            <span className="bg-white/10 text-blue-100 text-xs font-bold px-3 py-1 rounded-full">
              Code: {course.code}
            </span>
          </div>
          <h1 className="text-3xl font-extrabold">{course.title}</h1>
        </div>

        {/* Content Body */}
        <div className="p-8 space-y-8">
          
          {/* Metadata Grid - Updated to 4 Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Capacity */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center gap-3">
              <div className="p-3 bg-blue-100 text-blue-600 rounded-xl shrink-0">
                <Users size={20} />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium">Capacity</p>
                <p className="text-sm font-bold text-slate-800">
                  {course.enrolledCount || 0} / {course.capacity} Enrolled
                </p>
              </div>
            </div>

            {/* Credits */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center gap-3">
              <div className="p-3 bg-indigo-100 text-indigo-600 rounded-xl shrink-0">
                <BookOpen size={20} />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium">Credits</p>
                <p className="text-sm font-bold text-slate-800">{course.credits || 3} Units</p>
              </div>
            </div>

            {/* Status */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center gap-3">
              <div className="p-3 bg-emerald-100 text-emerald-600 rounded-xl shrink-0">
                <Calendar size={20} />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium">Status</p>
                <p className={`text-sm font-bold ${isFull ? 'text-red-600' : 'text-emerald-600'}`}>
                  {isFull ? 'Class Full' : 'Open for Enrolment'}
                </p>
              </div>
            </div>

            {/* Location Quick Badge */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center gap-3">
              <div className="p-3 bg-amber-100 text-amber-600 rounded-xl shrink-0">
                <MapPin size={20} />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium">Location</p>
                <p className="text-sm font-bold text-slate-800 truncate max-w-[110px]" title={course.location || 'Building A, Room 101'}>
                  {course.location || 'Building A, Room 101'}
                </p>
              </div>
            </div>
          </div>

          {/* Schedule & Venue Block */}
          <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200/80 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="p-2.5 bg-white border border-slate-200 rounded-xl text-blue-600 shrink-0">
                <Clock size={20} />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5">Time & Schedule</h4>
                <p className="text-sm font-semibold text-slate-800">
                  {
                    course.schedule || 
                    course.time || 
                    course.classTime || 
                    (course.startTime && course.endTime 
                      ? `${course.dayOfWeek ? course.dayOfWeek + ' • ' : ''}${course.startTime} - ${course.endTime}`
                      : null) || 
                    'Schedule Not Specified'
                  }
                </p>
              </div>
            </div>

            <div className="hidden md:block w-px h-10 bg-slate-200" />

            <div className="flex items-start gap-3">
              <div className="p-2.5 bg-white border border-slate-200 rounded-xl text-emerald-600 shrink-0">
                <MapPin size={20} />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5">Venue / Hall</h4>
                <p className="text-sm font-semibold text-slate-800">
                  {course.location || course.venue || course.room || 'Location Not Specified'}
                </p>
              </div>
            </div>
          </div>

          {/* Course Overview */}
          <div>
            <h2 className="text-lg font-bold text-slate-800 mb-2">Course Overview</h2>
            <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-line">
              {course.description}
            </p>
          </div>

          {/* Action / Transaction Form Bar */}
          {role === 'ROLE_STUDENT' && (
            <div className="pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <h3 className="font-bold text-slate-800 text-sm">Ready to join this class?</h3>
                <p className="text-xs text-slate-500">Enrolment takes effect immediately in your academic portal.</p>
              </div>

              <button
                onClick={handleEnrol}
                disabled={enrolling || isFull}
                className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-bold text-sm shadow-md transition disabled:opacity-50 flex items-center justify-center gap-2 shrink-0 cursor-pointer"
              >
                {enrolling ? (
                  <>
                    <Loader2 size={18} className="animate-spin" /> Enrolling...
                  </>
                ) : isFull ? (
                  'Course Full'
                ) : (
                  <>
                    <Sparkles size={18} /> Enrol Now
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}