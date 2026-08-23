import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { Calendar, Clock, MapPin, BookOpen, RefreshCw, AlertCircle } from 'lucide-react';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const TIME_SLOTS = [
  '08:00 AM', '09:00 AM', '10:00 AM', '11:00 AM', 
  '12:00 PM', '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM'
];

// Helper: Convert "08:00 AM" -> grid row index (1-based for CSS Grid)
const timeToRowIndex = (timeStr) => {
  const match = timeStr.match(/^(\d{1,2}):(\d{2})\s+([AP]M)$/i);
  if (!match) return 1;
  
  let [, hours, minutes, modifier] = match;
  let h = parseInt(hours, 10);
  if (modifier.toUpperCase() === 'PM' && h < 12) h += 12;
  if (modifier.toUpperCase() === 'AM' && h === 12) h = 0;
  
  const decimalHour = h + parseInt(minutes, 10) / 60;
  // 8 AM corresponds to row 1, 9 AM to row 2, etc.
  const startHour = 8; 
  return Math.max(1, Math.round(decimalHour - startHour) + 1);
};

export default function StudentTimetablePage() {
  const [timetable, setTimetable] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [viewMode, setViewMode] = useState('grid');

  useEffect(() => {
    fetchTimetable();
  }, []);

  const fetchTimetable = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.get('/enrolments/timetable');
      setTimetable(res.data || []);
    } catch (err) {
      console.error('Failed to load timetable:', err);
      setError('Unable to load your schedule. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const parseSchedule = (scheduleStrings, course) => {
    const parsedSlots = [];

    scheduleStrings.forEach((str) => {
      const match = str.match(/^(\w+)\s+(\d{1,2}:\d{2}\s+[AP]M)\s*-\s*(\d{1,2}:\d{2}\s+[AP]M)$/i);
      
      if (match) {
        const [, day, startTime, endTime] = match;
        
        // Calculate grid coordinates
        const dayIndex = DAYS.findIndex(d => d.toLowerCase() === day.toLowerCase());
        if (dayIndex !== -1) {
          const startRow = timeToRowIndex(startTime);
          const endRow = timeToRowIndex(endTime);
          const rowSpan = Math.max(1, endRow - startRow);

          parsedSlots.push({
            day,
            dayColumn: dayIndex + 2, // +2 because Column 1 is reserved for Time labels
            startRow,
            rowSpan,
            startTime,
            endTime,
            courseCode: course.courseCode,
            courseTitle: course.courseTitle,
            location: course.location,
            id: course.courseId
          });
        }
      }
    });

    return parsedSlots;
  };

  const allParsedSlots = timetable.flatMap(course => 
    parseSchedule(course.time || [], course)
  );

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Top Header Controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2.5">
            <Calendar className="text-blue-600" size={26} />
            My Weekly Timetable
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Overview of class schedules for your enrolled courses
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-slate-100 p-1 rounded-xl flex items-center border border-slate-200">
            <button
              onClick={() => setViewMode('grid')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition ${
                viewMode === 'grid' 
                  ? 'bg-white text-blue-600 shadow-xs' 
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Grid View
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition ${
                viewMode === 'list' 
                  ? 'bg-white text-blue-600 shadow-xs' 
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              List View
            </button>
          </div>

          <button
            onClick={fetchTimetable}
            className="p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition border border-slate-200"
            title="Refresh Timetable"
          >
            <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* Loading & Error States */}
      {loading ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 shadow-xs">
          <RefreshCw className="animate-spin mx-auto text-blue-600 mb-3" size={28} />
          <p className="text-sm font-medium text-slate-600">Loading your class schedule...</p>
        </div>
      ) : error ? (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 text-center text-rose-700 flex flex-col items-center gap-2">
          <AlertCircle size={24} />
          <p className="text-sm font-semibold">{error}</p>
        </div>
      ) : timetable.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 shadow-xs">
          <BookOpen className="mx-auto text-slate-300 mb-3" size={40} />
          <h3 className="text-base font-bold text-slate-700">No Enrolled Courses Found</h3>
          <p className="text-xs text-slate-500 mt-1">
            Enrol in courses from the catalog to see your weekly timetable schedule here.
          </p>
        </div>
      ) : viewMode === 'grid' ? (
        /* DYNAMIC SPANNING GRID VIEW */
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-x-auto">
          <div className="min-w-[750px]">
            {/* Header Row: Days */}
            <div className="grid grid-cols-6 bg-slate-50 border-b border-slate-200 text-center text-xs font-bold text-slate-600 uppercase py-3.5">
              <div className="text-slate-400">Time</div>
              {DAYS.map(day => (
                <div key={day}>{day}</div>
              ))}
            </div>

            {/* Timetable Grid Overlay Container */}
            <div className="relative grid grid-cols-6" style={{ gridTemplateRows: `repeat(${TIME_SLOTS.length}, minmax(72px, auto))` }}>
              
              {/* Background Grid Lines & Hour Labels */}
              {TIME_SLOTS.map((slotTime, rowIndex) => (
                <React.Fragment key={slotTime}>
                  {/* Time Label */}
                  <div 
                    className="px-3 py-2 border-r border-b border-slate-100 text-xs font-medium text-slate-400 text-center flex items-center justify-center bg-slate-50/50"
                    style={{ gridColumn: 1, gridRow: rowIndex + 1 }}
                  >
                    {slotTime}
                  </div>

                  {/* Empty Day Grid Cell Backgrounds */}
                  {DAYS.map((_, colIndex) => (
                    <div 
                      key={colIndex} 
                      className="border-r border-b border-slate-100 last:border-r-0"
                      style={{ gridColumn: colIndex + 2, gridRow: rowIndex + 1 }}
                    />
                  ))}
                </React.Fragment>
              ))}

              {/* Course Blocks Overlay */}
              {allParsedSlots.map((slot, idx) => (
                <div
                  key={`${slot.id}-${idx}`}
                  className="m-1 p-2 bg-blue-50/95 hover:bg-blue-100 border border-blue-200 rounded-xl transition shadow-2xs flex flex-col justify-between z-10"
                  style={{
                    gridColumn: slot.dayColumn,
                    gridRow: `${slot.startRow} / span ${slot.rowSpan}`,
                  }}
                >
                  <div>
                    <span className="inline-block px-1.5 py-0.5 bg-blue-600 text-white text-[10px] font-bold rounded">
                      {slot.courseCode}
                    </span>
                    <p className="text-xs font-bold text-slate-800 line-clamp-2 mt-1">
                      {slot.courseTitle}
                    </p>
                  </div>
                  
                  <div className="mt-1.5 pt-1.5 border-t border-blue-200/60 text-[11px] text-slate-600 space-y-0.5">
                    <div className="flex items-center gap-1 text-slate-500">
                      <Clock size={11} className="shrink-0 text-blue-600" />
                      <span>{slot.startTime} - {slot.endTime}</span>
                    </div>
                    <div className="flex items-center gap-1 text-slate-500">
                      <MapPin size={11} className="shrink-0 text-blue-600" />
                      <span className="truncate">{slot.location}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* LIST VIEW */
        <div className="grid gap-4 md:grid-cols-2">
          {timetable.map((course) => (
            <div 
              key={course.courseId} 
              className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:border-slate-300 transition space-y-3"
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="px-2.5 py-1 bg-blue-50 text-blue-700 text-xs font-extrabold rounded-lg border border-blue-100">
                    {course.courseCode}
                  </span>
                  <h3 className="text-base font-bold text-slate-800 mt-2">{course.courseTitle}</h3>
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-100">
                <div className="flex items-start gap-2 text-xs text-slate-600">
                  <Clock size={15} className="text-blue-600 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    {course.time && course.time.length > 0 ? (
                      course.time.map((t, i) => <div key={i} className="font-semibold text-slate-700">{t}</div>)
                    ) : (
                      <span className="text-slate-400">No time specified</span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-600">
                  <MapPin size={15} className="text-blue-600 shrink-0" />
                  <span>{course.location || 'Location TBA'}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}