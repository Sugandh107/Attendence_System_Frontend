import React, { useState, useEffect } from 'react';
import ApiService from '../services/api';

const AttendanceStats = () => {
  const [courses, setCourses] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [attendanceStats, setAttendanceStats] = useState([]);

  useEffect(() => {
    fetchCourses();
    fetchStudents();
  }, []);

  useEffect(() => {
    if (selectedCourse) {
      fetchAttendanceStats();
    }
  }, [selectedCourse]);

  const fetchCourses = async () => {
    try {
      const data = await ApiService.getCourses();
      setCourses(data);
    } catch (error) {
      console.error('Error fetching courses:', error);
    }
  };

  const fetchStudents = async () => {
    try {
      const data = await ApiService.getStudents();
      setStudents(data);
    } catch (error) {
      console.error('Error fetching students:', error,students);
    }
  };

  const fetchAttendanceStats = async () => {
    try {
      const course = courses.find(c => c._id === selectedCourse);
      if (course) {
        const stats = await Promise.all(
          course.students.map(async (student) => {
            const stat = await ApiService.getAttendanceStats(student._id, selectedCourse);
            return {
              student,
              ...stat
            };
          })
        );
        setAttendanceStats(stats);
      }
    } catch (error) {
      console.error('Error fetching attendance stats:', error);
    }
  };

  const getPercentageColor = (percentage) => {
    if (percentage >= 75) return 'text-green-600 bg-green-100';
    if (percentage >= 60) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const overallStats = attendanceStats.reduce(
    (acc, stat) => {
      acc.totalStudents += 1;
      acc.totalClasses += stat.total;
      acc.totalPresent += stat.present;
      acc.totalAbsent += stat.absent;
      return acc;
    },
    { totalStudents: 0, totalClasses: 0, totalPresent: 0, totalAbsent: 0 }
  );

  const overallPercentage = overallStats.totalClasses > 0 
    ? (overallStats.totalPresent / overallStats.totalClasses) * 100 
    : 0;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-medium text-gray-900">Attendance Statistics</h2>
      </div>

      <div className="bg-white shadow rounded-lg p-6">
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Course
          </label>
          <select
            value={selectedCourse}
            onChange={(e) => setSelectedCourse(e.target.value)}
            className="block w-full md:w-1/3 border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">Choose a course</option>
            {courses.map((course) => (
              <option key={course._id} value={course._id}>
                {course.name} ({course.code})
              </option>
            ))}
          </select>
        </div>

        {selectedCourse && attendanceStats.length > 0 && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="text-sm text-blue-600 font-medium">Total Students</p>
                <p className="text-2xl font-bold text-blue-900">{overallStats.totalStudents}</p>
              </div>
              <div className="bg-green-50 p-4 rounded-lg">
                <p className="text-sm text-green-600 font-medium">Total Present</p>
                <p className="text-2xl font-bold text-green-900">{overallStats.totalPresent}</p>
              </div>
              <div className="bg-red-50 p-4 rounded-lg">
                <p className="text-sm text-red-600 font-medium">Total Absent</p>
                <p className="text-2xl font-bold text-red-900">{overallStats.totalAbsent}</p>
              </div>
              <div className="bg-purple-50 p-4 rounded-lg">
                <p className="text-sm text-purple-600 font-medium">Overall Percentage</p>
                <p className="text-2xl font-bold text-purple-900">
                  {overallPercentage.toFixed(1)}%
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Student
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Roll Number
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Present
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Absent
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Total
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Percentage
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {attendanceStats.map((stat) => (
                    <tr key={stat.student._id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {stat.student.name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {stat.student.rollNumber}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-green-600">
                        {stat.present}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-red-600">
                        {stat.absent}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {stat.total}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getPercentageColor(
                            stat.percentage
                          )}`}
                        >
                          {stat.percentage.toFixed(1)}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {selectedCourse && attendanceStats.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            No attendance data available for this course.
          </div>
        )}
      </div>
    </div>
  );
};

export default AttendanceStats;
