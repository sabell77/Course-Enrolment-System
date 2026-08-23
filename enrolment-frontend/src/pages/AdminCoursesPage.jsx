import { useState, useEffect, useCallback, useMemo } from 'react';
import api from '../api/axios';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import EnrolledStudentsModal from '../components/EnrolledStudentsModal';
import { 
  Plus, Edit, Trash2, AlertCircle, CheckCircle2, X, Loader2, 
  Search, Filter, ArrowUpDown, ArrowUp, ArrowDown, Users, Clock, MapPin, Calendar 
} from 'lucide-react';

const DAYS_OF_WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const LEVELS = ['Beginner', 'Intermediate', 'Advanced'];

// Helper to format "10:00" to "10:00 AM"
const format12Hour = (time24) => {
  if (!time24) return '';
  const [h, m] = time24.split(':');
  let hours = parseInt(h, 10);
  const suffix = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  const formattedHours = hours < 10 ? `0${hours}` : hours;
  return `${formattedHours}:${m} ${suffix}`;
};

export default function AdminCoursesPage() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Search, Filter & Sort state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [sortConfig, setSortConfig] = useState({ key: 'code', direction: 'asc' });

  // Modal & Form state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  // Roster Modal state
  const [selectedCourseForRoster, setSelectedCourseForRoster] = useState(null);

  // Form State mapped to backend properties
  const [formData, setFormData] = useState({
    code: '',
    title: '',
    description: '',
    category: '',
    level: 'Beginner',
    capacity: 30,
    creditHour: 3,
    schedules: [
      { day: 'Monday', startTime: '10:00', endTime: '12:00', venue: 'Building A, Room 204' }
    ],
  });

  const fetchCourses = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/courses?size=100');
      setCourses(res.data.content || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch courses.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  const categories = useMemo(() => {
    const cats = courses.map((c) => c.category).filter(Boolean);
    return ['ALL', ...Array.from(new Set(cats))];
  }, [courses]);

  const handleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
    }));
  };

  const processedCourses = useMemo(() => {
    return courses
      .filter((course) => {
        const matchesSearch =
          course.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          course.code?.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory =
          selectedCategory === 'ALL' || course.category === selectedCategory;
        return matchesSearch && matchesCategory;
      })
      .sort((a, b) => {
        let aVal = a[sortConfig.key] ?? '';
        let bVal = b[sortConfig.key] ?? '';

        if (typeof aVal === 'string') aVal = aVal.toLowerCase();
        if (typeof bVal === 'string') bVal = bVal.toLowerCase();

        if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
  }, [courses, searchQuery, selectedCategory, sortConfig]);

  const handleOpenModal = (course = null) => {
    if (course) {
      setEditingCourse(course);
      
      // Parse backend time strings back to UI form structured array
      let parsedSchedules = [{ day: 'Monday', startTime: '10:00', endTime: '12:00', venue: course.location || '' }];
      if (Array.isArray(course.time) && course.time.length > 0) {
        parsedSchedules = course.time.map((timeStr) => {
          // Format sample: "Monday 10:00 AM - 12:00 PM"
          const parts = timeStr.split(' ');
          const day = parts[0] || 'Monday';
          return {
            day,
            startTime: '10:00',
            endTime: '12:00',
            venue: course.location || '',
          };
        });
      }

      setFormData({
        code: course.code,
        title: course.title,
        description: course.description || '',
        category: course.category || '',
        level: course.level || 'Beginner',
        capacity: course.capacity || 30,
        creditHour: course.creditHour || 3,
        schedules: parsedSchedules,
      });
    } else {
      setEditingCourse(null);
      setFormData({
        code: '',
        title: '',
        description: '',
        category: 'Computer Science',
        level: 'Beginner',
        capacity: 30,
        creditHour: 3,
        schedules: [
          { day: 'Monday', startTime: '10:00', endTime: '12:00', venue: 'Building A, Room 204' }
        ],
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingCourse(null);
  };

  const handleAddSchedule = () => {
    setFormData((prev) => ({
      ...prev,
      schedules: [
        ...prev.schedules,
        { day: 'Tuesday', startTime: '11:00', endTime: '12:00', venue: 'Building A, Room 204' }
      ]
    }));
  };

  const handleRemoveSchedule = (index) => {
    if (formData.schedules.length === 1) return;
    setFormData((prev) => ({
      ...prev,
      schedules: prev.schedules.filter((_, i) => i !== index)
    }));
  };

  const handleScheduleChange = (index, field, value) => {
    setFormData((prev) => {
      const updatedSchedules = [...prev.schedules];
      updatedSchedules[index] = { ...updatedSchedules[index], [field]: value };
      return { ...prev, schedules: updatedSchedules };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setSuccess('');

    // Transform UI schedule array into exact backend JSON payload expected by Postman
    const timeArray = formData.schedules.map((s) => {
      const startFormatted = format12Hour(s.startTime);
      const endFormatted = format12Hour(s.endTime);
      return `${s.day} ${startFormatted} - ${endFormatted}`;
    });

    const primaryLocation = formData.schedules.map(s => s.venue).filter(Boolean).join(' / ') || 'TBA';

    const payload = {
      code: formData.code,
      title: formData.title,
      description: formData.description,
      category: formData.category,
      level: formData.level,
      capacity: formData.capacity,
      creditHour: formData.creditHour,
      time: timeArray,
      location: primaryLocation,
    };

    try {
      if (editingCourse) {
        await api.put(`/courses/${editingCourse.id}`, payload);
        setSuccess('Course updated successfully.');
      } else {
        await api.post('/courses', payload);
        setSuccess('Course created successfully.');
      }
      handleCloseModal();
      fetchCourses();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save course.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (courseId) => {
    if (!window.confirm('Are you sure you want to delete this course?')) return;

    setDeletingId(courseId);
    setError('');
    setSuccess('');

    try {
      await api.delete(`/courses/${courseId}`);
      setSuccess('Course deleted successfully.');
      setCourses((prev) => prev.filter((c) => c.id !== courseId));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete course.');
    } finally {
      setDeletingId(null);
    }
  };

  const getSortIcon = (key) => {
    if (sortConfig.key !== key) return <ArrowUpDown size={14} className="text-slate-400" />;
    return sortConfig.direction === 'asc' ? (
      <ArrowUp size={14} className="text-blue-600" />
    ) : (
      <ArrowDown size={14} className="text-blue-600" />
    );
  };

  if (loading) return <LoadingSpinner message="Loading course management portal..." />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Manage Courses</h1>
          <p className="text-sm text-slate-500 mt-1">Add, update, or remove courses from the curriculum.</p>
        </div>

        <button
          onClick={() => handleOpenModal()}
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-4 py-2.5 rounded-xl shadow-xs transition flex items-center gap-2 text-sm shrink-0"
        >
          <Plus size={18} /> Add New Course
        </button>
      </div>

      {/* Banners */}
      {success && (
        <div className="flex items-center gap-2 bg-emerald-50 text-emerald-700 p-4 rounded-xl text-sm border border-emerald-200 font-medium mb-6">
          <CheckCircle2 size={18} className="shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 bg-red-50 text-red-600 p-4 rounded-xl text-sm border border-red-200 font-medium mb-6">
          <AlertCircle size={18} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Filter Bar */}
      {courses.length > 0 && (
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by course code or title..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition"
            />
          </div>

          <div className="relative min-w-[200px]">
            <Filter size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full pl-10 pr-8 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 appearance-none transition cursor-pointer text-slate-700 font-medium"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'ALL' ? 'All Categories' : cat}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Course List Table */}
      {courses.length === 0 ? (
        <EmptyState title="No courses in portal" description="Click 'Add New Course' above to populate the catalog." />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-xs font-bold">
                <tr>
                  <th onClick={() => handleSort('code')} className="px-6 py-4 cursor-pointer hover:bg-slate-100 transition select-none">
                    <div className="flex items-center gap-1.5">
                      <span>Code</span>
                      {getSortIcon('code')}
                    </div>
                  </th>
                  <th onClick={() => handleSort('title')} className="px-6 py-4 cursor-pointer hover:bg-slate-100 transition select-none">
                    <div className="flex items-center gap-1.5">
                      <span>Title</span>
                      {getSortIcon('title')}
                    </div>
                  </th>
                  <th onClick={() => handleSort('category')} className="px-6 py-4 cursor-pointer hover:bg-slate-100 transition select-none">
                    <div className="flex items-center gap-1.5">
                      <span>Category</span>
                      {getSortIcon('category')}
                    </div>
                  </th>
                  <th className="px-6 py-4">Schedules & Location</th>
                  <th onClick={() => handleSort('capacity')} className="px-6 py-4 cursor-pointer hover:bg-slate-100 transition select-none">
                    <div className="flex items-center gap-1.5">
                      <span>Capacity</span>
                      {getSortIcon('capacity')}
                    </div>
                  </th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {processedCourses.length > 0 ? (
                  processedCourses.map((course) => (
                    <tr key={course.id} className="hover:bg-slate-50/50 transition">
                      <td className="px-6 py-4 font-bold text-slate-800">{course.code}</td>
                      
                      <td className="px-6 py-4">
                        <button
                          onClick={() => setSelectedCourseForRoster(course)}
                          className="group flex items-center gap-2 text-left font-semibold text-slate-800 hover:text-blue-600 transition"
                          title="Click to view enrolled students"
                        >
                          <span>{course.title}</span>
                          <Users size={15} className="text-slate-400 group-hover:text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                        </button>
                      </td>

                      <td className="px-6 py-4">
                        <span className="bg-blue-50 text-blue-700 text-xs font-bold px-2.5 py-1 rounded-md">
                          {course.category || 'General'}
                        </span>
                      </td>

                      {/* Displaying schedules time array and location */}
                      <td className="px-6 py-4 text-xs text-slate-600 space-y-1">
                        {Array.isArray(course.time) && course.time.length > 0 ? (
                          course.time.map((t, idx) => (
                            <div key={idx} className="flex items-center gap-1.5">
                              <Clock size={12} className="text-slate-400 shrink-0" />
                              <span>{t}</span>
                            </div>
                          ))
                        ) : (
                          <span className="text-slate-400 italic">No time scheduled</span>
                        )}
                        <div className="flex items-center gap-1.5 pt-0.5 font-medium text-slate-700">
                          <MapPin size={12} className="text-slate-400 shrink-0" />
                          <span>{course.location || 'TBA'}</span>
                        </div>
                      </td>

                      <td className="px-6 py-4 text-slate-600">
                        {course.enrolledCount || 0} / {course.capacity}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleOpenModal(course)}
                            className="p-2 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                            title="Edit Course"
                          >
                            <Edit size={16} />
                          </button>
                          <button
                            onClick={() => handleDelete(course.id)}
                            disabled={deletingId === course.id}
                            className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition disabled:opacity-50"
                            title="Delete Course"
                          >
                            {deletingId === course.id ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                      No courses found matching your filter criteria.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-2xl w-full p-6 relative max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-150">
            <button
              onClick={handleCloseModal}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1 rounded-lg"
            >
              <X size={20} />
            </button>

            <h2 className="text-xl font-bold text-slate-800 mb-4">
              {editingCourse ? 'Edit Course' : 'Create New Course'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Course Code</label>
                  <input
                    type="text"
                    required
                    placeholder="CS102"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-blue-500"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
                  <input
                    type="text"
                    required
                    placeholder="Computer Science"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-blue-500"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">Course Title</label>
                  <input
                    type="text"
                    required
                    placeholder="Database Concept and Design"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-blue-500"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Level</label>
                  <select
                    value={formData.level}
                    onChange={(e) => setFormData({ ...formData, level: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-blue-500 bg-white"
                  >
                    {LEVELS.map((lvl) => (
                      <option key={lvl} value={lvl}>{lvl}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={2}
                  placeholder="Learn basic database concepts..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-blue-500 resize-none"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              {/* Dynamic Schedules Input Section */}
              <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/50 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <Calendar size={14} className="text-slate-500" /> Schedules & Locations
                  </span>
                  <button
                    type="button"
                    onClick={handleAddSchedule}
                    className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 bg-blue-50 px-2 py-1 rounded-lg border border-blue-100 hover:bg-blue-100/50 transition"
                  >
                    <Plus size={14} /> Add Slot
                  </button>
                </div>

                {formData.schedules.map((schedule, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2 items-center bg-white p-2.5 rounded-lg border border-slate-200 shadow-2xs">
                    {/* Day Select */}
                    <div className="col-span-3 sm:col-span-3">
                      <select
                        value={schedule.day}
                        onChange={(e) => handleScheduleChange(idx, 'day', e.target.value)}
                        className="w-full text-xs font-semibold px-2 py-1.5 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 bg-white"
                      >
                        {DAYS_OF_WEEK.map((d) => (
                          <option key={d} value={d}>{d}</option>
                        ))}
                      </select>
                    </div>

                    {/* Start Time */}
                    <div className="col-span-4 sm:col-span-2">
                      <input
                        type="time"
                        required
                        value={schedule.startTime}
                        onChange={(e) => handleScheduleChange(idx, 'startTime', e.target.value)}
                        className="w-full text-xs px-2 py-1.5 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500"
                      />
                    </div>

                    {/* End Time */}
                    <div className="col-span-4 sm:col-span-2">
                      <input
                        type="time"
                        required
                        value={schedule.endTime}
                        onChange={(e) => handleScheduleChange(idx, 'endTime', e.target.value)}
                        className="w-full text-xs px-2 py-1.5 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500"
                      />
                    </div>

                    {/* Venue Input */}
                    <div className="col-span-10 sm:col-span-4">
                      <input
                        type="text"
                        required
                        placeholder="Building A, Room 204"
                        value={schedule.venue}
                        onChange={(e) => handleScheduleChange(idx, 'venue', e.target.value)}
                        className="w-full text-xs px-2 py-1.5 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500"
                      />
                    </div>

                    {/* Remove Row Button */}
                    <div className="col-span-2 sm:col-span-1 text-right">
                      <button
                        type="button"
                        onClick={() => handleRemoveSchedule(idx)}
                        disabled={formData.schedules.length === 1}
                        className="p-1 text-slate-400 hover:text-red-500 disabled:opacity-30 rounded transition"
                        title="Delete slot"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Capacity</label>
                  <input
                    type="number"
                    min={1}
                    required
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-blue-500"
                    value={formData.capacity}
                    onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value) || 0 })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Credit Hours</label>
                  <input
                    type="number"
                    min={1}
                    required
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-blue-500"
                    value={formData.creditHour}
                    onChange={(e) => setFormData({ ...formData, creditHour: parseInt(e.target.value) || 0 })}
                  />
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-4 py-2 border border-slate-200 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-bold disabled:opacity-50 flex items-center gap-2"
                >
                  {submitting && <Loader2 size={16} className="animate-spin" />}
                  {editingCourse ? 'Save Changes' : 'Create Course'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Roster Modal */}
      {selectedCourseForRoster && (
        <EnrolledStudentsModal
          course={selectedCourseForRoster}
          onClose={() => setSelectedCourseForRoster(null)}
        />
      )}
    </div>
  );
}