import React, { useState } from 'react';
import { toast, ToastContainer } from 'react-toastify';
import { useNavigate } from 'react-router-dom'; // Import useNavigate

const Login = ({ onLogin }) => {
  const [loginInput, setLoginInput] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate(); // Initialize hook

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:3000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ loginInput, password }),
      });
      const data = await res.json();
      
      if (res.ok) {
        onLogin(data); // Update App State
        toast.success("Login Successful");
        navigate('/'); // Redirect to Dashboard
      } else {
        toast.error(data.message || "Login Failed");
      }
    } catch (error) {
      toast.error("Server Error");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-lg shadow-lg w-96">
        <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">System Login</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Username / Email</label>
            <input
              type="text"
              placeholder="admin, faculty, or your name"
              value={loginInput}
              onChange={(e) => setLoginInput(e.target.value)}
              className="w-full mt-1 p-2 border rounded focus:ring-blue-500"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Password</label>
            <input
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full mt-1 p-2 border rounded focus:ring-blue-500"
              required
            />
          </div>
          <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700">
            Login
          </button>
        </form>
        
      </div>
      <ToastContainer />
    </div>
  );
};

export default Login;