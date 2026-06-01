import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Search, User, LayoutDashboard, Settings } from 'lucide-react';

function Navbar({ user, setUser }) {
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleLogout = () => {
    localStorage.clear();
    setUser(null);
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary-color)' }}>
        <img src="/logo.png" alt="Skillora Logo" style={{ height: '32px', width: 'auto' }} />
        Skillora
      </Link>
      
      <div className="nav-links">
        <Link to="/search" className="nav-link" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Search size={18} /> Catalog
        </Link>
        
        {user ? (
          <>
            <Link to="/dashboard" className="nav-link">My Learning</Link>
            {user.role === 'ADMIN' && (
              <Link to="/admin" className="nav-link" style={{ color: 'var(--danger)' }}>Instructor Panel</Link>
            )}
            
            <div style={{ position: 'relative', cursor: 'pointer' }} onClick={() => setDropdownOpen(!dropdownOpen)}>
              <img 
                src={user.avatarUrl || `https://ui-avatars.com/api/?name=${user.name}&background=random`} 
                alt="Avatar" 
                style={{ width: '40px', height: '40px', borderRadius: '50%', border: '2px solid var(--border-color)' }}
              />
              
              {dropdownOpen && (
                <div style={{ position: 'absolute', top: '50px', right: 0, background: 'white', border: '1px solid var(--border-color)', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)', minWidth: '200px', zIndex: 1000, overflow: 'hidden' }}>
                  <div style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)', background: '#f8f9fa' }}>
                    <strong>{user.name}</strong>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{user.email}</div>
                  </div>
                  <Link to="/dashboard" className="nav-link" style={{ padding: '0.75rem 1rem', display: 'flex', gap: '0.5rem', width: '100%' }}><LayoutDashboard size={18} /> Dashboard</Link>
                  <button onClick={handleLogout} style={{ width: '100%', textAlign: 'left', padding: '0.75rem 1rem', background: 'none', border: 'none', color: 'var(--danger)', display: 'flex', gap: '0.5rem', cursor: 'pointer' }}>
                    <LogOut size={18} /> Logout
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          <>
            <Link to="/login" className="nav-link">Log In</Link>
            <Link to="/register" className="btn">Sign Up</Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
