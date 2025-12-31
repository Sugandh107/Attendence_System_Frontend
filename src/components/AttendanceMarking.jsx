import React, { useState, useEffect } from "react";
import ApiService from "../services/api";
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const AttendanceMarking = ({ user }) => {
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState("");
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [courseStudents, setCourseStudents] = useState([]);
  const [attendance, setAttendance] = useState({});

  useEffect(() => {
    fetchCourses();
  }, []);

  useEffect(() => {
    if (selectedCourse && selectedDate) {
      fetchAttendanceData();
    }
  }, [selectedCourse, selectedDate]);

  const fetchCourses = async () => {
    try {
      const data = await ApiService.getCourses();
      
      // FILTER LOGIC
      if (user && user.role === 'faculty') {
        // Only show courses where course.faculty._id matches user._id
        const myCourses = data.filter(c => c.faculty && c.faculty._id === user._id);
        setCourses(myCourses);
      } else {
        // Admin sees all
        setCourses(data);
      }

    } catch (error) {
      console.error("Error fetching courses:", error);
    }
  };

  const fetchAttendanceData = async () => {
    try {
      const course = courses.find((c) => c._id === selectedCourse);
      if (course) {
        setCourseStudents(course.students);

        // Fetch existing attendance for the date
        const existingAttendance = await ApiService.getAttendanceByDate(
          selectedDate,
          selectedCourse
        );

        // Create attendance map
        const attendanceMap = {};
        existingAttendance.forEach((record) => {
          attendanceMap[record.student._id] = record.status;
        });

        setAttendance(attendanceMap);
      }
    } catch (error) {
      console.error("Error fetching attendance data:", error);
    }
  };

  const handleAttendanceChange = async (studentId, status) => {
    try {
      await ApiService.markAttendance({
        student: studentId,
        course: selectedCourse,
        date: selectedDate,
        status: status,
      }).then(()=>{
        toast.success(`Attendance marked successfully  `);
        console.log("marked");
        
      });

      setAttendance((prev) => ({
        ...prev,
        [studentId]: status,
      }));
    } catch (error) {
      console.error("Error marking attendance:", error);
    }
  };

  const markAllPresent = async () => {
    for (const student of courseStudents) {
      await handleAttendanceChange(student._id, "present");
    }
  };

  const markAllAbsent = async () => {
    for (const student of courseStudents) {
      await handleAttendanceChange(student._id, "absent");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-medium text-gray-900">Mark Attendance</h2>
      </div>

      <div className="bg-white shadow rounded-lg p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Course
            </label>
            <select
              value={selectedCourse}
              onChange={(e) => setSelectedCourse(e.target.value)}
              className="block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Choose a course</option>
              {courses.map((course) => (
                <option key={course._id} value={course._id}>
                  {course.name} ({course.code})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Date
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>

        {selectedCourse && courseStudents.length > 0 && (
          <>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-md font-medium text-gray-900">
                Students in{" "}
                {courses.find((c) => c._id === selectedCourse)?.name}
              </h3>
              <div className="space-x-2">
                <button
                  onClick={markAllPresent}
                  className="px-3 py-1 bg-green-100 text-green-800 text-sm rounded-md hover:bg-green-200"
                >
                  Mark All Present
                </button>
                <button
                  onClick={markAllAbsent}
                  className="px-3 py-1 bg-red-100 text-red-800 text-sm rounded-md hover:bg-red-200"
                >
                  Mark All Absent
                </button>
              </div>
            </div>

            <div className="space-y-2">
              {courseStudents.map((student) => (
                <div
                  key={student._id}
                  className="flex items-center justify-between p-3 border border-gray-200 rounded-lg"
                >
                  <div>
                    <p className="font-medium text-gray-900">{student.name}</p>
                    <p className="text-sm text-gray-500">
                      {student.rollNumber}
                    </p>
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() =>
                        handleAttendanceChange(student._id, "present")
                      }
                      className={`px-4 py-2 rounded-md text-sm font-medium ${
                        attendance[student._id] === "present"
                          ? "bg-green-500 text-white"
                          : "bg-gray-100 text-gray-700 hover:bg-green-100"
                      }`}
                    >
                      Present
                    </button>
                    <button
                      onClick={() =>
                        handleAttendanceChange(student._id, "absent")
                      }
                      className={`px-4 py-2 rounded-md text-sm font-medium ${
                        attendance[student._id] === "absent"
                          ? "bg-red-500 text-white"
                          : "bg-gray-100 text-gray-700 hover:bg-red-100"
                      }`}
                    >
                      Absent
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {selectedCourse && courseStudents.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            No students enrolled in this course. Please enroll students first.
          </div>
        )}
      </div>
      <ToastContainer/>
    </div>
  );
};

export default AttendanceMarking;
