import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function AdminAddCourse() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [isPaid, setIsPaid] = useState(false);
  const [price, setPrice] = useState('');
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  const handleAddCourse = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.post('/api/admin/courses', { title, description, category, thumbnailUrl, isPaid, price }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage('Course created successfully!');
      setTimeout(() => navigate('/admin'), 1500);
    } catch (err) {
      setMessage('Error creating course.');
    }
  };

  return (
    <div>
      <h2 className="title-center">Admin - Add New Course</h2>
      <div className="card">
        {message && <div style={{ color: message.includes('Error') ? 'var(--danger)' : 'var(--success)', marginBottom: '1rem' }}>{message}</div>}
        <form onSubmit={handleAddCourse}>
          <div className="form-group">
            <label>Course Title</label>
            <input type="text" className="form-control" value={title} onChange={e => setTitle(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea className="form-control" value={description} onChange={e => setDescription(e.target.value)} rows="4" required></textarea>
          </div>
          <div className="form-group">
            <label>Category</label>
            <input type="text" className="form-control" value={category} onChange={e => setCategory(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Thumbnail URL (Optional)</label>
            <input type="url" className="form-control" value={thumbnailUrl} onChange={e => setThumbnailUrl(e.target.value)} />
          </div>
          <div className="form-group" style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '1rem' }}>
            <input type="checkbox" id="isPaid" checked={isPaid} onChange={e => setIsPaid(e.target.checked)} style={{ width: '20px', height: '20px' }} />
            <label htmlFor="isPaid" style={{ margin: 0 }}>This is a Paid Course</label>
          </div>
          {isPaid && (
            <div className="form-group">
              <label>Price (₹)</label>
              <input type="number" min="0" className="form-control" value={price} onChange={e => setPrice(e.target.value)} required />
            </div>
          )}
          <button type="submit" className="btn" style={{ width: '100%', marginTop: '1rem' }}>Publish Course</button>
        </form>
      </div>
    </div>
  );
}

export default AdminAddCourse;
