import React from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ user, children }) => {
  if (!user) {
    // If not logged in, redirect to Login
    return <Navigate to="/login" replace />;
  }
  // If logged in, render the child component (Dashboard)
  return children;
};

export default ProtectedRoute;