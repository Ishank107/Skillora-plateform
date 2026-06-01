import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { PlayerSkeleton } from '../components/SkeletonLoader';
import { CheckCircle, Circle, ArrowLeft } from 'lucide-react';

function CoursePlayer() {
  const { id } = useParams();
  const [course, setCourse] = useState(null);
  const [activeLesson, setActiveLesson] = useState(null);
  const [completedLessons, setCompletedLessons] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCourseData = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get(`/api/courses/${id}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        });
        setCourse(res.data);
        setCompletedLessons(res.data.progress || []);
        if (res.data.lessons && res.data.lessons.length > 0) {
          // Find first uncompleted lesson, or just the first lesson
          const firstUncompleted = res.data.lessons.find(l => !(res.data.progress || []).includes(l.id));
          setActiveLesson(firstUncompleted || res.data.lessons[0]);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchCourseData();
  }, [id]);

  const markComplete = async () => {
    if (!activeLesson) return;
    try {
      const token = localStorage.getItem('token');
      await axios.post('/api/progress', { lessonId: activeLesson.id }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!completedLessons.includes(activeLesson.id)) {
        setCompletedLessons([...completedLessons, activeLesson.id]);
      }
      
      // Auto advance to next lesson
      const currentIndex = course.lessons.findIndex(l => l.id === activeLesson.id);
      if (currentIndex < course.lessons.length - 1) {
        setActiveLesson(course.lessons[currentIndex + 1]);
      }
    } catch (err) {
      console.error('Failed to mark progress');
    }
  };

  if (loading) return <PlayerSkeleton />;
  if (!course) return <div className="card title-center">Course not found.</div>;

  const progressPercent = course.lessons.length === 0 ? 0 : Math.round((completedLessons.length / course.lessons.length) * 100);

  return (
    <div style={{ maxWidth: '1600px', margin: '0 auto' }}>
      <div style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <Link to="/dashboard" style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
          <ArrowLeft size={16} /> Back
        </Link>
        <h2 style={{ fontSize: '1.25rem' }}>{course.title}</h2>
      </div>

      <div className="player-layout">
        <div className="player-main">
          {activeLesson ? (
            <>
              {activeLesson.videoUrl ? (
                <div className="video-wrapper">
                  <iframe src={activeLesson.videoUrl} title={activeLesson.title} allowFullScreen frameBorder="0"></iframe>
                </div>
              ) : (
                <div style={{ background: 'var(--surface-color)', padding: '3rem', borderRadius: '8px', border: '1px solid var(--border-color)', marginBottom: '1.5rem', minHeight: '400px' }}>
                  {activeLesson.content}
                </div>
              )}
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', background: 'var(--surface-color)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                <div>
                  <h2 style={{ fontSize: '1.5rem' }}>{activeLesson.title}</h2>
                  <p style={{ color: 'var(--text-secondary)' }}>Lesson {activeLesson.orderIndex} of {course.lessons.length}</p>
                </div>
                <button 
                  className={`btn ${completedLessons.includes(activeLesson.id) ? 'btn-outline' : ''}`}
                  onClick={markComplete}
                  style={{ gap: '0.5rem' }}
                >
                  {completedLessons.includes(activeLesson.id) ? (
                    <><CheckCircle size={18} /> Completed</>
                  ) : 'Mark as Complete'}
                </button>
              </div>
              
              {activeLesson.content && activeLesson.videoUrl && (
                <div style={{ marginTop: '1.5rem', padding: '1.5rem', background: 'var(--surface-color)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                  <h3 style={{ marginBottom: '1rem' }}>Lesson Notes</h3>
                  <p>{activeLesson.content}</p>
                </div>
              )}
            </>
          ) : (
            <div className="card title-center">No lessons available for this course yet.</div>
          )}
        </div>

        <div className="player-sidebar">
          <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-color)' }}>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>Course Content</h3>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
              <span>{completedLessons.length} / {course.lessons.length} Completed</span>
              <span>{progressPercent}%</span>
            </div>
            <div style={{ width: '100%', height: '4px', background: 'var(--border-color)', borderRadius: '2px', overflow: 'hidden' }}>
              <div style={{ width: `${progressPercent}%`, height: '100%', background: 'var(--success)', transition: 'width 0.3s' }}></div>
            </div>
          </div>
          
          <div style={{ overflowY: 'auto', flex: 1 }}>
            {course.lessons.map(lesson => {
              const isCompleted = completedLessons.includes(lesson.id);
              const isActive = activeLesson?.id === lesson.id;
              return (
                <div 
                  key={lesson.id} 
                  className={`lesson-item ${isActive ? 'active' : ''}`}
                  onClick={() => setActiveLesson(lesson)}
                >
                  {isCompleted ? <CheckCircle size={18} color="var(--success)" /> : <Circle size={18} color="var(--text-muted)" />}
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '0.95rem', fontWeight: isActive ? 600 : 400, color: isActive ? 'var(--primary-color)' : 'var(--text-primary)' }}>
                      {lesson.orderIndex}. {lesson.title}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default CoursePlayer;
