import React from 'react';
import { Link } from 'react-router-dom';
import { PlayCircle, ShieldCheck, TrendingUp, Users } from 'lucide-react';

function Landing() {
  return (
    <div>
      {/* Hero Section */}
      <div style={{ display: 'flex', flexDirection: 'column', md: { flexDirection: 'row' }, alignItems: 'center', gap: '3rem', padding: '4rem 0', minHeight: 'calc(100vh - 80px)' }}>
        <div style={{ flex: 1 }}>
          <span style={{ color: 'var(--primary-color)', fontWeight: 700, fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Elevate Your Career</span>
          <h1 style={{ fontSize: '3.5rem', fontWeight: 800, lineHeight: 1.2, margin: '1.5rem 0', color: 'var(--text-primary)' }}>
            Learn without <br /> <span style={{ color: 'var(--primary-color)' }}>limits.</span>
          </h1>
          <p style={{ fontSize: '1.25rem', color: 'var(--text-secondary)', marginBottom: '2.5rem', maxWidth: '500px', lineHeight: 1.6 }}>
            Build skills with courses, certificates, and degrees online from world-class universities and companies.
          </p>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <Link to="/register" className="btn" style={{ padding: '1rem 2rem', fontSize: '1.1rem' }}>
              Join for Free
            </Link>
            <Link to="/search" className="btn btn-outline" style={{ padding: '1rem 2rem', fontSize: '1.1rem' }}>
              Explore Catalog
            </Link>
          </div>
        </div>
        <div style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
          <div style={{ position: 'relative' }}>
            <img 
              src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80" 
              alt="Students learning" 
              style={{ width: '100%', maxWidth: '600px', borderRadius: '16px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.15)' }} 
            />
            <div style={{ position: 'absolute', bottom: '-20px', left: '-20px', background: 'var(--surface-color)', padding: '1.5rem', borderRadius: '12px', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ background: '#dcfce7', padding: '1rem', borderRadius: '50%' }}><ShieldCheck size={28} color="var(--success)" /></div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '1.25rem' }}>100%</div>
                <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Verified Content</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div style={{ padding: '5rem 0', borderTop: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)' }}>
        <h2 className="title-center" style={{ marginBottom: '4rem' }}>Why learn with Skillora?</h2>
        <div className="grid">
          <div className="card" style={{ textAlign: 'center', border: 'none', boxShadow: 'none' }}>
            <div style={{ display: 'inline-flex', background: '#eff6ff', padding: '1.5rem', borderRadius: '50%', marginBottom: '1.5rem' }}>
              <PlayCircle size={36} color="var(--primary-color)" />
            </div>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Learn anything</h3>
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>Explore any interest or trending topic, take prerequisites, and advance your skills.</p>
          </div>
          <div className="card" style={{ textAlign: 'center', border: 'none', boxShadow: 'none' }}>
            <div style={{ display: 'inline-flex', background: '#fef3c7', padding: '1.5rem', borderRadius: '50%', marginBottom: '1.5rem' }}>
              <TrendingUp size={36} color="var(--warning)" />
            </div>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Achieve your goals</h3>
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>Complete courses to unlock new career opportunities and reach your personal milestones.</p>
          </div>
          <div className="card" style={{ textAlign: 'center', border: 'none', boxShadow: 'none' }}>
            <div style={{ display: 'inline-flex', background: '#fce7f3', padding: '1.5rem', borderRadius: '50%', marginBottom: '1.5rem' }}>
              <Users size={36} color="#db2777" />
            </div>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Expert Instructors</h3>
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>Learn from industry experts who are passionate about teaching and sharing their knowledge.</p>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div style={{ padding: '6rem 0', textAlign: 'center' }}>
        <h2 style={{ fontSize: '2.5rem', marginBottom: '1.5rem', fontWeight: 800 }}>Ready to transform your life?</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', marginBottom: '2.5rem', maxWidth: '600px', margin: '0 auto 2.5rem' }}>
          Join thousands of learners from around the world and start learning today.
        </p>
        <Link to="/register" className="btn" style={{ padding: '1.25rem 3rem', fontSize: '1.1rem' }}>
          Get Started Now
        </Link>
      </div>
    </div>
  );
}

export default Landing;
