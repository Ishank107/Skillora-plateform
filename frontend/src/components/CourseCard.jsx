import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Users } from 'lucide-react';

function CourseCard({ course, to }) {
  return (
    <Link to={to} className="course-card" style={{ textDecoration: 'none', color: 'inherit' }}>
      <img 
        src={course.thumbnailUrl || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&q=80'} 
        alt={course.title} 
        className="course-thumbnail" 
      />
      <div className="course-body">
        <h3 className="course-title">{course.title}</h3>
        <p className="course-instructor">{course.instructor?.name || 'Unknown Instructor'}</p>
        <div className="course-meta">
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <BookOpen size={16} /> {course._count?.lessons || 0} Lessons
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <Users size={16} /> {course._count?.enrollments || 0} Students
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontWeight: 600, color: course.isPaid ? 'var(--text-primary)' : 'var(--success)', marginLeft: 'auto' }}>
            {course.isPaid ? `₹${course.price}` : 'Free'}
          </span>
        </div>
      </div>
    </Link>
  );
}

export default CourseCard;
