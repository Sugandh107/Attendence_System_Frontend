const API_BASE_URL = 'http://localhost:3000/api';

class ApiService {
  async request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    if (config.body && typeof config.body === 'object') {
      config.body = JSON.stringify(config.body);
    }

    const response = await fetch(url, config);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  }

  // Students
  getStudents() {
    return this.request('/students');
  }

  createStudent(student) {
    return this.request('/students', {
      method: 'POST',
      body: student,
    });
  }

  updateStudent(id, student) {
    return this.request(`/students/${id}`, {
      method: 'PUT',
      body: student,
    });
  }

  deleteStudent(id) {
    return this.request(`/students/${id}`, {
      method: 'DELETE',
    });
  }

  // Courses
  getCourses() {
    return this.request('/courses');
  }

  createCourse(course) {
    return this.request('/courses', {
      method: 'POST',
      body: course,
    });
  }

  addStudentToCourse(courseId, studentId) {
    return this.request(`/courses/${courseId}/students/${studentId}`, {
      method: 'POST',
    });
  }

  // Attendance
  markAttendance(attendance) {
    return this.request('/attendance', {
      method: 'POST',
      body: attendance,
    });
  }

  getAttendanceByDate(date, courseId) {
    return this.request(`/attendance/date/${date}/course/${courseId}`);
  }

  getAttendanceStats(studentId, courseId) {
    return this.request(`/attendance/stats/${studentId}/${courseId}`);
  }
}

export default new ApiService();
