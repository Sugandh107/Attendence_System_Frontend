import React, { useState, useEffect } from 'react';
import { toast, ToastContainer } from 'react-toastify';

const FacultyManagement = () => {
  const [faculties, setFaculties] = useState([]);
  const [formData, setFormData] = useState({ name: '', email: '', password: '', department: '' });
  const [editingId, setEditingId] = useState(null); // Track if editing

  useEffect(() => {
    fetchFaculties();
  }, []);

  const fetchFaculties = async () => {
    try {
      const res = await fetch('http://localhost:3000/api/auth/faculties');
      const data = await res.json();
      setFaculties(data);
    } catch (err) { console.error(err); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      let url = 'http://localhost:3000/api/auth/register';
      let method = 'POST';

      if (editingId) {
        url = `http://localhost:3000/api/auth/${editingId}`;
        method = 'PUT';
      }

      const res = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (res.ok) {
        toast.success(editingId ? "Faculty Updated!" : "Faculty Added!");
        fetchFaculties();
        resetForm();
      } else {
        toast.error("Operation Failed");
      }
    } catch (err) { toast.error("Error"); }
  };

  const handleEdit = (faculty) => {
    setFormData({
      name: faculty.name,
      email: faculty.email,
      department: faculty.department || '',
      password: '' // Keep empty unless changing
    });
    setEditingId(faculty._id);
  };

  const handleDelete = async (id) => {
    if(!window.confirm("Are you sure? This cannot be undone.")) return;
    try {
        const res = await fetch(`http://localhost:3000/api/auth/${id}`, { method: 'DELETE' });
        if(res.ok) {
            toast.success("Faculty Deleted");
            fetchFaculties();
        }
    } catch (err) { toast.error("Delete Failed"); }
  };

  const resetForm = () => {
    setFormData({ name: '', email: '', password: '', department: '' });
    setEditingId(null);
  };

  return (
    <div className="space-y-6">
      <ToastContainer />
      <h2 className="text-lg font-medium text-gray-900">Manage Faculties</h2>
      
      {/* Form */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-md font-medium mb-4">{editingId ? 'Edit Faculty' : 'Register New Faculty'}</h3>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input placeholder="Full Name" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="border p-2 rounded" required />
            <input placeholder="Email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="border p-2 rounded" required />
            <input 
                placeholder={editingId ? "New Password (Optional)" : "Password"} 
                value={formData.password} 
                onChange={e => setFormData({...formData, password: e.target.value})} 
                className="border p-2 rounded" 
                required={!editingId} 
            />
            <input placeholder="Department" value={formData.department} onChange={e => setFormData({...formData, department: e.target.value})} className="border p-2 rounded" />
            
            <div className="md:col-span-2 flex space-x-2">
                <button type="submit" className="bg-blue-600 text-white p-2 rounded flex-1">
                    {editingId ? 'Update Faculty' : 'Add Faculty'}
                </button>
                {editingId && (
                    <button type="button" onClick={resetForm} className="bg-gray-300 text-gray-700 p-2 rounded">
                        Cancel
                    </button>
                )}
            </div>
        </form>
      </div>

      {/* List */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-md font-medium mb-4">Faculty List</h3>
        <ul className="divide-y">
            {faculties.map(f => (
                <li key={f._id} className="py-3 flex justify-between items-center">
                    <div>
                        <p className="font-medium">{f.name}</p>
                        <p className="text-sm text-gray-500">{f.email} | {f.department}</p>
                    </div>
                    <div className="space-x-2">
                        <button onClick={() => handleEdit(f)} className="text-blue-600 hover:text-blue-800 text-sm">Edit</button>
                        <button onClick={() => handleDelete(f._id)} className="text-red-600 hover:text-red-800 text-sm">Delete</button>
                    </div>
                </li>
            ))}
        </ul>
      </div>
    </div>
  );
};
export default FacultyManagement;