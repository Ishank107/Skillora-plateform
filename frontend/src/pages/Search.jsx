import React, { useState, useEffect } from 'react';
import axios from 'axios';
import CourseCard from '../components/CourseCard';
import { CourseSkeleton } from '../components/SkeletonLoader';
import { Search as SearchIcon } from 'lucide-react';

function Search() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [priceFilter, setPriceFilter] = useState('all');

  useEffect(() => {
    const fetchCourses = async () => {
      setLoading(true);
      try {
        const res = await axios.get(`/api/courses?search=${query}&priceFilter=${priceFilter}`);
        setCourses(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    
    const timer = setTimeout(() => { fetchCourses(); }, 300);
    return () => clearTimeout(timer);
  }, [query, priceFilter]);

  return (
    <div>
      <div style={{ marginBottom: '3rem', textAlign: 'center' }}>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>What do you want to learn?</h1>
        <div style={{ position: 'relative', maxWidth: '600px', margin: '0 auto', display: 'flex', gap: '1rem' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <SearchIcon style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input 
              type="text" 
              className="form-control" 
              placeholder="Search for courses, skills, or topics..." 
              value={query}
              onChange={e => setQuery(e.target.value)}
              style={{ paddingLeft: '3rem', height: '50px', fontSize: '1.1rem', borderRadius: '8px' }}
            />
          </div>
          <select 
            className="form-control" 
            value={priceFilter} 
            onChange={e => setPriceFilter(e.target.value)}
            style={{ width: '150px', height: '50px', borderRadius: '8px', cursor: 'pointer' }}
          >
            <option value="all">All Courses</option>
            <option value="free">Free</option>
            <option value="paid">Paid</option>
          </select>
        </div>
      </div>

      <div className="grid">
        {loading ? (
          Array(6).fill(0).map((_, i) => <CourseSkeleton key={i} />)
        ) : (
          courses.map(course => <CourseCard key={course.id} course={course} to={`/courses/${course.id}`} />)
        )}
      </div>
      
      {!loading && courses.length === 0 && (
        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
          <h3>No courses found for "{query}"</h3>
        </div>
      )}
    </div>
  );
}

export default Search;
