import { useState, useEffect } from 'react';
import api from '../api/axios';
import { X, UserCheck, Mail } from 'lucide-react';

export default function EnrolledStudentsModal({ course, onClose }) {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const res = await api.get(`/admin/courses/${course.id || course._id}/students`);
        setStudents(res.data || []);
      } catch (err) {
        console.error('Failed to load students:', err);
      } finally {
        setLoading(false);
      }
    };

    if (course) fetchStudents();
  }, [course]);

  // Helper to extract full student name from DB or construct it from email prefix
  const getStudentName = (student) => {
    // 1. Check for real full name fields returned from backend
    const dbName =
      student.studentName ||
      student.fullName ||
      student.name ||
      student.user?.fullName ||
      student.user?.name ||
      student.student?.fullName ||
      student.student?.name;

    if (dbName && dbName.trim() !== '') {
      return dbName;
    }

    // 2. Fallback: Parse full name from email prefix (e.g. "jane.doe@gmail.com" -> "Jane Doe")
    const email = student.studentId || student.studentEmail || student.email || student.user?.email || '';
    if (email && email.includes('@')) {
      const prefix = email.split('@')[0];
      
      // Splits on dots, underscores, or hyphens (e.g. john.doe -> ["john", "doe"])
      return prefix
        .split(/[._-]/)
        .filter(Boolean)
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
        .join(' ');
    }

    return 'Student Account';
  };

  // Helper to extract student email
  const getStudentEmail = (student) => {
    return (
      student.studentEmail ||
      student.studentId ||
      student.email ||
      student.user?.email ||
      student.student?.email ||
      '-'
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full border border-slate-200 shadow-xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div>
            <h3 className="text-lg font-bold text-slate-800">
              Enrolled Students ({students.length})
            </h3>
            <p className="text-xs text-slate-500">{course.code} - {course.title}</p>
          </div>
          <button 
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200/50 transition"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 max-h-[60vh] overflow-y-auto">
          {loading ? (
            <p className="text-center py-8 text-sm text-slate-400">Loading student list...</p>
          ) : students.length > 0 ? (
            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-xs font-bold sticky top-0">
                  <tr>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Email</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {students.map((student, idx) => (
                    <tr key={student.enrolmentId || student._id || student.id || idx} className="hover:bg-slate-50/60 transition">
                      <td className="px-4 py-3 font-semibold text-slate-800">
                        <div className="flex items-center gap-2.5">
                          <div className="p-1.5 bg-blue-50 text-blue-600 rounded-lg shrink-0">
                            <UserCheck size={16} />
                          </div>
                          <span>{getStudentName(student)}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        <div className="flex items-center gap-1.5">
                          <Mail size={13} className="text-slate-400 shrink-0" />
                          <span>{getStudentEmail(student)}</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12 text-slate-400 text-sm">
              No students currently enrolled in this course.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}