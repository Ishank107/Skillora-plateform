import React from 'react';

export function CourseSkeleton() {
  return (
    <div className="course-card">
      <div className="skeleton" style={{ height: '180px' }}></div>
      <div className="course-body">
        <div className="skeleton" style={{ height: '24px', width: '80%', marginBottom: '1rem' }}></div>
        <div className="skeleton" style={{ height: '16px', width: '60%', marginBottom: '2rem' }}></div>
        <div className="course-meta">
          <div className="skeleton" style={{ height: '20px', width: '40px' }}></div>
          <div className="skeleton" style={{ height: '20px', width: '80px' }}></div>
        </div>
      </div>
    </div>
  );
}

export function PlayerSkeleton() {
  return (
    <div className="player-layout">
      <div className="player-main">
        <div className="skeleton" style={{ height: '500px', borderRadius: '8px', marginBottom: '1.5rem' }}></div>
        <div className="skeleton" style={{ height: '32px', width: '60%', marginBottom: '1rem' }}></div>
        <div className="skeleton" style={{ height: '20px', width: '100%', marginBottom: '0.5rem' }}></div>
        <div className="skeleton" style={{ height: '20px', width: '80%' }}></div>
      </div>
      <div className="player-sidebar skeleton"></div>
    </div>
  );
}
