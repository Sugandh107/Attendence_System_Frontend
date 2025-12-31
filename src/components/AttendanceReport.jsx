import React, { useState, useEffect } from 'react';
import ApiService from '../services/api';

const AttendanceReport = () => {
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [report, setReport] = useState(null);

  useEffect(() => {
    const load = async () => {
        const data = await ApiService.getCourses();
        setCourses(data);
    };
    load();
  }, []);

  const handleGenerate = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`http://localhost:3000/api/attendance/report?courseId=${selectedCourse}&startDate=${startDate}&endDate=${endDate}`);
      const data = await res.json();
      setReport(data);
    } catch (error) { console.error(error); }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-lg font-medium text-gray-900">Date Range Report</h2>
      <div className="bg-white p-6 rounded-lg shadow">
        <form onSubmit={handleGenerate} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
            <div>
                <label className="block text-sm mb-1">Course</label>
                <select className="w-full border p-2 rounded" onChange={e => setSelectedCourse(e.target.value)}>
                    <option value="">Select</option>
                    {courses.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
            </div>
            <div>
                <label className="block text-sm mb-1">Start Date</label>
                <input type="date" className="w-full border p-2 rounded" onChange={e => setStartDate(e.target.value)} />
            </div>
            <div>
                <label className="block text-sm mb-1">End Date</label>
                <input type="date" className="w-full border p-2 rounded" onChange={e => setEndDate(e.target.value)} />
            </div>
            <button className="bg-green-600 text-white p-2 rounded">Check Results</button>
        </form>
      </div>

      {report && (
        <div className="bg-white shadow rounded-lg overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                    <tr><th>Name</th><th>Present</th><th>Absent</th><th>%</th></tr>
                </thead>
                <tbody className="divide-y">
                    {report.map((row, i) => (
                        <tr key={i} className="text-center">
                            <td className="py-3">{row.student.name}</td>
                            <td className="text-green-600">{row.present}</td>
                            <td className="text-red-600">{row.absent}</td>
                            <td>{row.percentage.toFixed(1)}%</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
      )}
    </div>
  );
};
export default AttendanceReport;