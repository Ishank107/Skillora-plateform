import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { PlusCircle, PlayCircle, ArrowLeft, Edit2, Trash2 } from 'lucide-react';
import Modal from '../components/Modal';

function AdminManageCourse() {
  const { id } = useParams();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  
  const [title, setTitle] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [content, setContent] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [editingLessonId, setEditingLessonId] = useState(null);

  const fetchCourse = async () => {
    try {
      const res = await axios.get(`/api/courses/${id}`);
      setCourse(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourse();
  }, [id]);

  const handleSaveLesson = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setErrorMsg('');
    try {
      const token = localStorage.getItem('token');
      let finalVideoUrl = videoUrl;
      if (videoUrl.includes('watch?v=')) {
        finalVideoUrl = videoUrl.replace('watch?v=', 'embed/');
      } else if (videoUrl.includes('youtu.be/')) {
        finalVideoUrl = videoUrl.replace('youtu.be/', 'www.youtube.com/embed/');
      }

      if (editingLessonId) {
        await axios.put(`/api/admin/lessons/${editingLessonId}`, { title, videoUrl: finalVideoUrl, content }, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setIsEditModalOpen(false);
      } else {
        await axios.post(`/api/admin/courses/${id}/lessons`, { title, videoUrl: finalVideoUrl, content }, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setIsAddModalOpen(false);
      }
      
      resetForm();
      fetchCourse();
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Failed to save lesson');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteLesson = async (lessonId) => {
    if (!window.confirm('Are you sure you want to delete this lesson?')) return;
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`/api/admin/lessons/${lessonId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchCourse();
    } catch (err) {
      alert('Failed to delete lesson');
    }
  };

  const openAddModal = () => {
    resetForm();
    setIsAddModalOpen(true);
  };

  const openEditModal = (lesson) => {
    setEditingLessonId(lesson.id);
    setTitle(lesson.title);
    setVideoUrl(lesson.videoUrl || '');
    setContent(lesson.content || '');
    setIsEditModalOpen(true);
  };

  const resetForm = () => {
    setTitle('');
    setVideoUrl('');
    setContent('');
    setErrorMsg('');
    setEditingLessonId(null);
  };

  if (loading) return <div className="title-center" style={{marginTop: '3rem'}}>Loading Course Details...</div>;
  if (!course) return <div className="title-center">Course not found.</div>;

  return (
    <div>
      <div style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <Link to="/admin" style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
          <ArrowLeft size={16} /> Back to Dashboard
        </Link>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', padding: '2rem', background: 'var(--surface-color)', border: '1px solid var(--border-color)', borderRadius: '8px' }}>
        <div>
          <span style={{ padding: '0.25rem 0.75rem', background: '#eff6ff', color: 'var(--primary-color)', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 600, marginBottom: '0.5rem', display: 'inline-block' }}>{course.category}</span>
          <h2 style={{ fontSize: '2rem' }}>{course.title}</h2>
          <p style={{ color: 'var(--text-secondary)' }}>{course.lessons.length} Lessons • {course._count.enrollments} Enrollments</p>
        </div>
        <button className="btn" onClick={openAddModal}>
          <PlusCircle size={18} /> Add Lesson
        </button>
      </div>

      <div style={{ background: 'var(--surface-color)', border: '1px solid var(--border-color)', borderRadius: '8px', overflow: 'hidden' }}>
        <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-color)', fontWeight: 600, fontSize: '1.25rem' }}>Course Curriculum</div>
        {course.lessons.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>No lessons added yet. Click "Add Lesson" to start building your course.</div>
        ) : (
          <div>
            {course.lessons.map((lesson, index) => (
              <div key={lesson.id} style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-color)', display: 'flex', gap: '1.5rem', alignItems: 'flex-start' }}>
                <div style={{ background: '#f8f9fa', padding: '0.5rem', borderRadius: '50%' }}><PlayCircle color="var(--primary-color)" size={24} /></div>
                <div style={{ flex: 1 }}>
                  <h4 style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>Lesson {index + 1}: {lesson.title}</h4>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '0.5rem' }}>{lesson.content}</p>
                  {lesson.videoUrl && <a href={lesson.videoUrl} target="_blank" rel="noreferrer" style={{ fontSize: '0.85rem' }}>Video Link Attached</a>}
                </div>
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <button onClick={() => openEditModal(lesson)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }} title="Edit"><Edit2 size={18} /></button>
                  <button onClick={() => handleDeleteLesson(lesson.id)} style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer' }} title="Delete"><Trash2 size={18} /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal isOpen={isAddModalOpen || isEditModalOpen} onClose={() => { setIsAddModalOpen(false); setIsEditModalOpen(false); }} title={editingLessonId ? "Edit Lesson" : "Add New Lesson"}>
        {errorMsg && <div style={{ color: 'var(--danger)', marginBottom: '1rem' }}>{errorMsg}</div>}
        <form onSubmit={handleSaveLesson}>
          <div className="form-group">
            <label>Lesson Title</label>
            <input type="text" className="form-control" value={title} onChange={e => setTitle(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>YouTube Video Link</label>
            <input type="url" className="form-control" value={videoUrl} onChange={e => setVideoUrl(e.target.value)} placeholder="e.g. https://www.youtube.com/watch?v=..." />
          </div>
          <div className="form-group">
            <label>Lesson Content / Notes</label>
            <textarea className="form-control" value={content} onChange={e => setContent(e.target.value)} rows="5"></textarea>
          </div>
          <button type="submit" className="btn" style={{ width: '100%', marginTop: '1rem' }} disabled={isSaving}>
            {isSaving ? 'Saving...' : 'Save Lesson'}
          </button>
        </form>
      </Modal>
    </div>
  );
}

export default AdminManageCourse;
