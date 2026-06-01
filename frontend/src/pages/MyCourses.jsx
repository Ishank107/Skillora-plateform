import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

function MyCourses() {
  const [courses, setCourses] = useState([]);

  useEffect(() => {
    const fetchMyCourses = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('/api/my-courses', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setCourses(res.data);
      } catch (err) {
        console.error('Failed to fetch enrolled courses');
      }
    };
    fetchMyCourses();
  }, []);

  return (
    <div>
      <h2 className="title-center">My Enrolled Courses</h2>
      <div className="courses-grid">
        {courses.map(course => (
          <div key={course.id} className="course-card" style={{ borderLeft: '4px solid var(--success)' }}>
            <span className="badge">{course.category}</span>
            <h3>{course.title}</h3>
            <p>{course.description}</p>
            <div style={{ textAlign: 'right' }}>
              <Link to={`/courses/${course.id}`} className="btn">Continue Learning</Link>
            </div>
          </div>
        ))}
        {courses.length === 0 && (
          <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '3rem' }}>
            <p style={{ marginBottom: '1rem', color: 'var(--text-secondary)' }}>You have not enrolled in any courses yet.</p>
            <Link to="/courses" className="btn">Explore Courses</Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default MyCourses;
