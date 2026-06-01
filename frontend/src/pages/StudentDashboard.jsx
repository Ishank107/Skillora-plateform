import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { CourseSkeleton } from '../components/SkeletonLoader';
import { PlayCircle } from 'lucide-react';

function StudentDashboard() {
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('/api/my-learning', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setEnrollments(res.data);
      } catch (err) {
        console.error('Failed to fetch dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  return (
    <div>
      <h2 style={{ fontSize: '2rem', marginBottom: '2rem' }}>My Learning</h2>
      
      <div className="grid">
        {loading ? (
          Array(3).fill(0).map((_, i) => <CourseSkeleton key={i} />)
        ) : enrollments.length > 0 ? (
          enrollments.map(course => (
            <div key={course.id} className="course-card">
              <img src={course.thumbnailUrl || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800'} alt={course.title} className="course-thumbnail" />
              <div className="course-body">
                <h3 className="course-title">{course.title}</h3>
                <p className="course-instructor">{course.instructor?.name}</p>
                
                <div style={{ marginTop: 'auto' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>
                    <span>{course.progressPercent}% Complete</span>
                    <span>{course.completedLessons} / {course.totalLessons} Lessons</span>
                  </div>
                  <div style={{ width: '100%', height: '6px', background: 'var(--border-color)', borderRadius: '3px', overflow: 'hidden', marginBottom: '1rem' }}>
                    <div style={{ width: `${course.progressPercent}%`, height: '100%', background: 'var(--primary-color)' }}></div>
                  </div>
                  <Link to={`/learn/${course.id}`} className="btn" style={{ width: '100%' }}>
                    <PlayCircle size={18} /> Resume Course
                  </Link>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '4rem', background: 'var(--surface-color)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
            <h3 style={{ marginBottom: '1rem' }}>You aren't enrolled in any courses</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>Discover your next skill from our extensive catalog.</p>
            <Link to="/search" className="btn">Browse Catalog</Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default StudentDashboard;
