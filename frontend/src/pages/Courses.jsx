import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

function Courses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await axios.get('/api/courses');
        setCourses(res.data);
      } catch (err) {
        console.error('Failed to fetch courses');
      } finally {
        setLoading(false);
      }
    };
    fetchCourses();
  }, []);

  return (
    <div>
      <h2 className="title-center">Available Courses</h2>
      {loading ? (
        <p style={{ textAlign: 'center' }}>Loading courses...</p>
      ) : (
        <div className="courses-grid">
          {courses.map(course => (
            <div key={course.id} className="course-card">
              <span className="badge">{course.category}</span>
              <h3>{course.title}</h3>
              <p>{course.description}</p>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Instructor: {course.instructorName}</span>
                <Link to={`/courses/${course.id}`} className="btn" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}>View Details</Link>
              </div>
            </div>
          ))}
          {courses.length === 0 && <p>No courses available right now.</p>}
        </div>
      )}
    </div>
  );
}

export default Courses;
