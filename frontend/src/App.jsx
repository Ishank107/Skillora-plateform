import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './index.css';

// Components
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Search from './pages/Search';
import CourseDetails from './pages/CourseDetails';
import StudentDashboard from './pages/StudentDashboard';
import CoursePlayer from './pages/CoursePlayer';
import AdminDashboard from './pages/AdminDashboard';
import AdminAddCourse from './pages/AdminAddCourse';
import AdminManageCourse from './pages/AdminManageCourse';

function AppContent() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      setUser({
        token,
        role: localStorage.getItem('role'),
        name: localStorage.getItem('name'),
        email: localStorage.getItem('email'),
        avatarUrl: localStorage.getItem('avatarUrl')
      });
    }
    setLoading(false);
  }, []);

  if (loading) return null;

  return (
    <div className="app-container">
      <Navbar user={user} setUser={setUser} />
      
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={user ? <Navigate to="/search" /> : <Login setUser={setUser} />} />
          <Route path="/register" element={user ? <Navigate to="/search" /> : <Register />} />
          
          <Route path="/search" element={<Search />} />
          <Route path="/courses/:id" element={<CourseDetails user={user} />} />
          
          {/* Protected Student Routes */}
          <Route path="/dashboard" element={<ProtectedRoute user={user}><StudentDashboard /></ProtectedRoute>} />
          <Route path="/learn/:id" element={<ProtectedRoute user={user}><CoursePlayer /></ProtectedRoute>} />
          
          {/* Protected Admin Routes */}
          <Route path="/admin" element={<ProtectedRoute user={user} requiredRole="ADMIN"><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/add-course" element={<ProtectedRoute user={user} requiredRole="ADMIN"><AdminAddCourse /></ProtectedRoute>} />
          <Route path="/admin/courses/:id" element={<ProtectedRoute user={user} requiredRole="ADMIN"><AdminManageCourse /></ProtectedRoute>} />
          
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
    </div>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;
