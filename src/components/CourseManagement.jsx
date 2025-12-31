import React, { useState, useEffect } from 'react';
import ApiService from '../services/api';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
// 1. Import Icons
import { Pencil, Trash2, Users, Plus, UserPlus, BookOpen } from 'lucide-react';

const CourseManagement = () => {
  const [courses, setCourses] = useState([]);
  const [students, setStudents] = useState([]);
  const [faculties, setFaculties] = useState([]);
  
  const [showForm, setShowForm] = useState(false);
  const [showEnrollForm, setShowEnrollForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({
    name: '', 
    code: '', 
    description: '', 
    faculty: ''
  });

  const [enrollData, setEnrollData] = useState({
    courseId: '',
    studentId: ''
  });

  useEffect(() => {
    fetchCourses();
    fetchStudents();
    fetchFaculties(); 
  }, []);

  const fetchCourses = async () => {
    try {
      const res = await fetch('http://localhost:3000/api/courses');
      const data = await res.json();
      setCourses(data);
    } catch (error) { console.error('Error fetching courses:', error); }
  };
  
  const fetchStudents = async () => {
    try {
      const data = await ApiService.getStudents();
      setStudents(data);
    } catch (error) { console.error('Error fetching students:', error); }
  };

  const fetchFaculties = async () => {
    try {
      const res = await fetch('http://localhost:3000/api/auth/faculties');
      const data = await res.json();
      setFaculties(data);
    } catch (error) { console.error('Error fetching faculties:', error); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        const res = await fetch(`http://localhost:3000/api/courses/${editingId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
        });
        if (res.ok) {
            toast.success("Course Updated Successfully");
        } else {
            toast.error("Failed to update course");
        }
      } else {
        await ApiService.createCourse(formData);
        toast.success("Course Created Successfully");
      }
      
      fetchCourses();
      resetForm();
    } catch (error) { 
      console.error(error);
      toast.error("Operation Failed"); 
    }
  };

  const handleDelete = async (id) => {
    if(!window.confirm("Are you sure you want to delete this course? This cannot be undone.")) return;
    try {
        const res = await fetch(`http://localhost:3000/api/courses/${id}`, { method: 'DELETE' });
        if (res.ok) {
            toast.success("Course Deleted");
            fetchCourses();
        } else {
            toast.error("Failed to delete course");
        }
    } catch (error) { toast.error("Delete Failed"); }
  };

  const handleEdit = (course) => {
    setFormData({
        name: course.name,
        code: course.code,
        description: course.description || '',
        faculty: course.faculty ? course.faculty._id : ''
    });
    setEditingId(course._id);
    setShowForm(true);
    setShowEnrollForm(false);
  };

  const handleEnrollment = async (e) => {
    e.preventDefault();
    if (!enrollData.courseId || !enrollData.studentId) {
        toast.warning("Please select both a course and a student");
        return;
    }

    try {
      await ApiService.addStudentToCourse(enrollData.courseId, enrollData.studentId);
      toast.success("Student Enrolled Successfully");
      fetchCourses();
      setEnrollData({ courseId: '', studentId: '' });
      setShowEnrollForm(false);
    } catch (error) {
      console.error(error);
      toast.error("Enrollment Failed");
    }
  };

  const resetForm = () => {
    setFormData({ name: '', code: '', description: '', faculty: '' });
    setEditingId(null);
    setShowForm(false);
  };

  return (
    <div className="space-y-6">
      <ToastContainer />
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-medium text-gray-900 flex items-center gap-2">
            <BookOpen size={24} className="text-blue-600"/>
            Course Management
        </h2>
        <div className="space-x-2 flex">
          <button
            onClick={() => {
                setShowEnrollForm(!showEnrollForm);
                setShowForm(false);
            }}
            className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 gap-2"
          >
            {/* Enrollment Icon */}
            <UserPlus size={18} />
            {showEnrollForm ? 'Cancel Enrollment' : 'Enroll Student'}
          </button>
          <button
            onClick={() => {
                setShowForm(!showForm);
                setShowEnrollForm(false);
                if (editingId) resetForm(); 
            }}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 gap-2"
          >
            {/* Add Icon */}
            {showForm ? 'Cancel' : <><Plus size={18} /> Add Course</>}
          </button>
        </div>
      </div>

      {/* ENROLLMENT FORM */}
      {showEnrollForm && (
        <div className="bg-white shadow rounded-lg p-6 border-l-4 border-green-500">
          <h3 className="text-lg font-medium mb-4 flex items-center gap-2">
            <UserPlus size={20} className="text-green-600"/>
            Enroll Student in Course
          </h3>
          <form onSubmit={handleEnrollment} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700">Select Course</label>
                    <select 
                        required 
                        value={enrollData.courseId} 
                        onChange={(e) => setEnrollData({...enrollData, courseId: e.target.value})} 
                        className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                    >
                        <option value="">Choose a course</option>
                        {courses.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Select Student</label>
                    <select 
                        required 
                        value={enrollData.studentId} 
                        onChange={(e) => setEnrollData({...enrollData, studentId: e.target.value})} 
                        className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                    >
                        <option value="">Choose a student</option>
                        {students.map(s => <option key={s._id} value={s._id}>{s.name} ({s.rollNumber})</option>)}
                    </select>
                </div>
            </div>
            <div className="flex justify-end space-x-3 mt-4">
                <button 
                    type="button" 
                    onClick={() => setShowEnrollForm(false)} 
                    className="px-4 py-2 border rounded-md text-gray-700"
                >
                    Cancel
                </button>
                <button 
                    type="submit" 
                    className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                >
                    Enroll
                </button>
            </div>
          </form>
        </div>
      )}

      {/* COURSE FORM (Add/Edit) */}
      {showForm && (
        <div className="bg-white shadow rounded-lg p-6 border-l-4 border-blue-500">
          <h3 className="text-lg font-medium mb-4">{editingId ? 'Edit Course' : 'Add New Course'}</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700">Course Name</label>
                    <input 
                        type="text" 
                        required 
                        value={formData.name} 
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })} 
                        className="mt-1 block w-full border border-gray-300 px-3 py-2 rounded-md" 
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Course Code</label>
                    <input 
                        type="text" 
                        required 
                        value={formData.code} 
                        onChange={(e) => setFormData({ ...formData, code: e.target.value })} 
                        className="mt-1 block w-full border border-gray-300 px-3 py-2 rounded-md" 
                    />
                </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Assign Faculty</label>
              <select 
                value={formData.faculty} 
                onChange={(e) => setFormData({ ...formData, faculty: e.target.value })} 
                className="mt-1 block w-full border border-gray-300 px-3 py-2 rounded-md"
              >
                <option value="">None</option>
                {faculties.map((f) => <option key={f._id} value={f._id}>{f.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Description</label>
              <textarea 
                value={formData.description} 
                onChange={(e) => setFormData({ ...formData, description: e.target.value })} 
                className="mt-1 block w-full border border-gray-300 px-3 py-2 rounded-md"
                rows="3"
              />
            </div>
            <div className="flex justify-end space-x-3">
              <button 
                type="button" 
                onClick={resetForm} 
                className="px-4 py-2 border rounded-md text-gray-700"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                {editingId ? 'Update Course' : 'Create Course'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* COURSE LIST */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {courses.map((course) => (
          <div key={course._id} className="bg-white shadow rounded-lg p-6 relative flex flex-col justify-between hover:shadow-md transition-shadow">
            <div>
                <div className="flex justify-between items-start mb-2">
                    <h3 className="text-lg font-semibold text-gray-900 leading-tight">{course.name}</h3>
                    <div className="flex space-x-2 flex-shrink-0 ml-2">
                        {/* Edit Icon */}
                        <button 
                            onClick={() => handleEdit(course)} 
                            className="text-blue-500 hover:text-blue-700 p-1"
                            title="Edit Course"
                        >
                            <Pencil size={18} />
                        </button>
                        {/* Delete Icon */}
                        <button 
                            onClick={() => handleDelete(course._id)} 
                            className="text-red-500 hover:text-red-700 p-1"
                            title="Delete Course"
                        >
                            <Trash2 size={18} />
                        </button>
                    </div>
                </div>
                
                <p className="text-sm text-gray-600 mb-3 font-mono bg-gray-50 inline-block px-2 py-1 rounded">
                    {course.code}
                </p>
                
                {course.description && (
                    <p className="text-sm text-gray-500 mb-4 line-clamp-2">{course.description}</p>
                )}
            </div>

            <div className="mt-4 pt-4 border-t border-gray-100">
                <div className="mb-3 p-2 bg-purple-50 rounded border border-purple-100">
                    <p className="text-xs text-purple-600 uppercase font-bold mb-1">Assigned Faculty</p>
                    <p className="text-sm font-medium text-purple-900 truncate">
                        {course.faculty ? course.faculty.name : <span className="text-gray-400 italic">Unassigned</span>}
                    </p>
                </div>

                <div className="flex items-center text-sm text-gray-600">
                    {/* Student Icon */}
                    <Users size={16} className="mr-2" />
                    <span className="font-medium">{course?.students?.length || 0} Students Enrolled</span>
                </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CourseManagement;