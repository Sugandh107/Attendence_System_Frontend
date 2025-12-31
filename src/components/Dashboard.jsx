import React, { useState } from 'react';
import { 
  Users, 
  BookOpen, 
  GraduationCap, 
  ClipboardCheck, 
  CalendarRange, 
  BarChart3, 
  LogOut 
} from 'lucide-react';

import StudentManagement from './StudentManagement';
import CourseManagement from './CourseManagement';
import AttendanceMarking from './AttendanceMarking';
import AttendanceStats from './AttendanceStats';
import FacultyManagement from './FacultyManagement';
import AttendanceReport from './AttendanceReport';

// NOTE: Login component is no longer imported here. Route protection handles it.

const Dashboard = ({ user, onLogout }) => {
  const [activeTab, setActiveTab] = useState('');

  // 1. Set default tab on load if empty
  if (!activeTab && user) {
     setActiveTab(user.role === 'admin' ? 'students' : 'attendance');
  }

  // 2. DEFINE TABS BASED ON ROLE
  const getTabs = () => {
    if (user.role === 'admin') {
      return [
        { id: 'students', label: 'Students', icon: <Users size={20} /> },
        { id: 'courses', label: 'Courses', icon: <BookOpen size={20} /> },
        { id: 'faculties', label: 'Faculty Mgmt', icon: <GraduationCap size={20} /> },
        { id: 'attendance', label: 'Mark Attendance', icon: <ClipboardCheck size={20} /> },
        { id: 'report', label: 'Date Report', icon: <CalendarRange size={20} /> },
        { id: 'stats', label: 'Overall Stats', icon: <BarChart3 size={20} /> },
      ];
    }
    // Faculty Role
    return [
      { id: 'attendance', label: 'Mark Attendance', icon: <ClipboardCheck size={20} /> },
      { id: 'report', label: 'View Results', icon: <CalendarRange size={20} /> },
    ];
  };

  const tabs = getTabs();

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <ClipboardCheck className="text-blue-600" />
                AMS <span className="text-sm font-normal text-gray-500">| {user.name} ({user.role})</span>
              </h1>
            </div>
            <button 
              onClick={onLogout} 
              className="flex items-center gap-2 px-3 py-2 text-red-600 hover:bg-red-50 rounded-md transition-colors text-sm font-medium"
            >
              <LogOut size={18} />
              Logout
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {/* Tab Navigation */}
          <div className="border-b border-gray-200 mb-6">
            <nav className="-mb-px flex space-x-4 overflow-x-auto">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`${
                    activeTab === tab.id 
                      ? 'border-blue-500 text-blue-600' 
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center gap-2`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              ))}
            </nav>
          </div>

          <div className="mt-6">
            {/* Render Content */}
            {user.role === 'admin' && activeTab === 'students' && <StudentManagement />}
            {user.role === 'admin' && activeTab === 'courses' && <CourseManagement />}
            {user.role === 'admin' && activeTab === 'faculties' && <FacultyManagement />}
            {user.role === 'admin' && activeTab === 'stats' && <AttendanceStats />}

            {activeTab === 'attendance' && <AttendanceMarking user={user} />}
            {activeTab === 'report' && <AttendanceReport />}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;