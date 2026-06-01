import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Users, BookOpen, GraduationCap, PlusCircle, Settings } from 'lucide-react';
import { Link } from 'react-router-dom';

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [myCourses, setMyCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        const [statsRes, coursesRes] = await Promise.all([
          axios.get('/api/admin/stats', { headers: { Authorization: `Bearer ${token}` } }),
          axios.get('/api/admin/courses', { headers: { Authorization: `Bearer ${token}` } })
        ]);
        setStats(statsRes.data);
        setMyCourses(coursesRes.data);
      } catch (err) {
        console.error('Failed to fetch admin data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <div className="title-center" style={{ marginTop: '3rem' }}>Loading Admin Panel...</div>;
  if (!stats) return <div className="title-center" style={{ marginTop: '3rem', color: 'var(--danger)' }}>Access Denied</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '2rem' }}>Instructor Dashboard</h2>
        <Link to="/admin/add-course" className="btn"><PlusCircle size={18} /> Create New Course</Link>
      </div>

      <div className="grid" style={{ marginBottom: '3rem' }}>
        <div className="stat-card">
          <div className="stat-label" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}><Users size={20} /> Total Users</div>
          <div className="stat-value">{stats.stats.totalUsers}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}><BookOpen size={20} /> Total Courses</div>
          <div className="stat-value">{stats.stats.totalCourses}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}><GraduationCap size={20} /> Total Enrollments</div>
          <div className="stat-value">{stats.stats.totalEnrollments}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', color: 'var(--success)' }}>Total Earnings</div>
          <div className="stat-value" style={{ color: 'var(--success)' }}>₹{stats.stats.totalEarnings.toFixed(2)}</div>
        </div>
      </div>

      <div style={{ marginBottom: '3rem' }}>
        <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>My Created Courses</h3>
        <div className="grid">
          {myCourses.map(course => (
            <div key={course.id} className="course-card" style={{ padding: '1.5rem' }}>
              <h4 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>{course.title}</h4>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>{course._count.lessons} Lessons • {course._count.enrollments} Students</p>
              <Link to={`/admin/courses/${course.id}`} className="btn btn-outline" style={{ width: '100%' }}>
                <Settings size={16} /> Manage Content
              </Link>
            </div>
          ))}
          {myCourses.length === 0 && <div className="card title-center" style={{ gridColumn: '1 / -1' }}>You haven't created any courses yet.</div>}
        </div>
      </div>

      <div style={{ background: 'var(--surface-color)', border: '1px solid var(--border-color)', borderRadius: '8px', overflow: 'hidden' }}>
        <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-color)', fontWeight: 600, fontSize: '1.25rem' }}>Recent Users</div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: '#f8f9fa', borderBottom: '1px solid var(--border-color)' }}>
                <th style={{ padding: '1rem 1.5rem', color: 'var(--text-secondary)' }}>Name</th>
                <th style={{ padding: '1rem 1.5rem', color: 'var(--text-secondary)' }}>Email</th>
                <th style={{ padding: '1rem 1.5rem', color: 'var(--text-secondary)' }}>Role</th>
                <th style={{ padding: '1rem 1.5rem', color: 'var(--text-secondary)' }}>Joined</th>
              </tr>
            </thead>
            <tbody>
              {stats.recentUsers.map(u => (
                <tr key={u.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <td style={{ padding: '1rem 1.5rem', fontWeight: 500 }}>{u.name}</td>
                  <td style={{ padding: '1rem 1.5rem', color: 'var(--text-secondary)' }}>{u.email}</td>
                  <td style={{ padding: '1rem 1.5rem' }}>
                    <span style={{ padding: '0.25rem 0.5rem', background: u.role === 'ADMIN' ? '#fee2e2' : '#e0e7ff', color: u.role === 'ADMIN' ? 'var(--danger)' : 'var(--primary-color)', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 600 }}>{u.role}</span>
                  </td>
                  <td style={{ padding: '1rem 1.5rem', color: 'var(--text-secondary)' }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
