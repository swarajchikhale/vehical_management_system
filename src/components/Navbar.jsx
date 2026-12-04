import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { Car, Wrench, Shield, User, Sparkles, Sun, Moon, Clock, HelpCircle, X } from 'lucide-react';

export const Navbar = ({ activeTab, setActiveTab }) => {
  const { currentUser, switchRole } = useAuth();
  const { vehicles = [], bookings = [], services = [] } = useData() || {};
  const availableFleetCount = vehicles.filter(v => v.status === 'available').length;
  
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('dp_theme') || 'dark';
  });

  const [timeStr, setTimeStr] = useState('');
  const [showShortcuts, setShowShortcuts] = useState(false);

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setTimeStr(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    };
    updateClock();
    const interval = setInterval(updateClock, 10000);
    return () => clearInterval(interval);
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.setAttribute('data-palette', theme === 'light' ? 'sapphire' : 'midnight');
    localStorage.setItem('dp_theme', theme);
  }, [theme]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
      if (e.key === 't' || e.key === 'T') {
        setTheme(prev => prev === 'dark' ? 'light' : 'dark');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const getPendingNotificationCount = () => {
    if (currentUser.role === 'admin') {
      return services.filter(s => s.status === 'pending').length;
    }
    if (currentUser.role === 'mechanic') {
      return services.filter(s => s.status === 'assigned' || s.status === 'in_progress').length;
    }
    return bookings.filter(b => b.user_id === currentUser.id && b.status === 'active').length;
  };

  const notificationCount = getPendingNotificationCount();

  return (
    <header style={{
      position: 'sticky',
      top: 0,
      zIndex: 100,
      background: 'var(--bg-glass)',
      backdropFilter: 'blur(20px)',
      WebkitBackdropFilter: 'blur(20px)',
      borderBottom: '1px solid var(--border-color)',
      padding: '0.75rem 0',
      transition: 'all 0.3s ease'
    }}>
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        {/* Brand Logo */}
        <div 
          onClick={() => setActiveTab('home')}
          style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }}
        >
          <div style={{
            background: 'var(--gradient-primary)',
            padding: '0.6rem',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: 'var(--shadow-glow)'
          }}>
            <Car size={26} color="#ffffff" />
          </div>
          <div>
            <div style={{ fontFamily: 'Outfit, sans-serif', fontSize: '1.4rem', fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1 }}>
              Drive<span className="text-gradient">Pulse</span>
            </div>
            <div style={{ fontSize: '0.7rem', color: 'var(--accent-emerald)', fontWeight: 600, cursor: 'help' }} title="All dispatch services & vehicle fleet APIs operational">● System Active • Vehicle OS • Fleet Ready</div>
          </div>
        </div>

        {/* Navigation Links */}
        <nav style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
          <button 
            className={`btn btn-sm ${activeTab === 'home' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('home')}
            style={{ borderRadius: '9999px', padding: '0.45rem 1rem' }}
            title="Explore high-performance vehicle rentals and roadside services"
          >
            Home
          </button>
          <button 
            className={`btn btn-sm ${activeTab === 'vehicles' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('vehicles')}
            style={{ borderRadius: '9999px', padding: '0.45rem 1rem', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
            title="Browse available vehicle rental inventory"
          >
            <Car size={15} /> Rental Fleet
            {availableFleetCount > 0 && (
              <span style={{
                fontSize: '0.68rem',
                padding: '0.08rem 0.4rem',
                borderRadius: '9999px',
                background: activeTab === 'vehicles' ? 'rgba(255,255,255,0.22)' : 'rgba(16, 185, 129, 0.16)',
                color: activeTab === 'vehicles' ? '#ffffff' : 'var(--accent-emerald)',
                fontWeight: 700,
                lineHeight: 1.2
              }}>
                {availableFleetCount}
              </span>
            )}
          </button>
          <button 
            className={`btn btn-sm ${activeTab === 'mechanics' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('mechanics')}
            style={{ borderRadius: '9999px', padding: '0.45rem 1rem' }}
            title="Request emergency roadside mechanic dispatch"
          >
            <Wrench size={15} /> Mechanic Services
          </button>
          <button 
            className={`btn btn-sm ${['dashboard', 'admin', 'mechanic_dash'].includes(activeTab) ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => {
              if (currentUser.role === 'admin') setActiveTab('admin');
              else if (currentUser.role === 'mechanic') setActiveTab('mechanic_dash');
              else setActiveTab('dashboard');
            }}
            title={`Access ${currentUser.role.toUpperCase()} management portal`}
            style={{ borderRadius: '9999px', padding: '0.45rem 1rem', display: 'inline-flex', alignItems: 'center' }}
          >
            <Shield size={15} style={{ marginRight: '0.35rem' }} /> Portal ({currentUser.role.toUpperCase()})
            {notificationCount > 0 && (
              <span style={{
                marginLeft: '0.45rem',
                background: '#ef4444',
                color: '#ffffff',
                fontSize: '0.68rem',
                fontWeight: 800,
                padding: '0.1rem 0.45rem',
                borderRadius: '9999px',
                lineHeight: 1
              }}>
                {notificationCount}
              </span>
            )}
          </button>
        </nav>

        {/* Dark / Light Theme Toggle & Role Switcher */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          {/* Dark/Light Theme Toggle Button */}
          <button
            onClick={() => setTheme(prev => prev === 'dark' ? 'light' : 'dark')}
            title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Theme (Press 'T')`}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.45rem',
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border-color)',
              borderRadius: '9999px',
              padding: '0.4rem 0.85rem',
              color: 'var(--text-main)',
              fontSize: '0.82rem',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
          >
            {theme === 'dark' ? <Sun size={15} color="var(--accent-amber)" /> : <Moon size={15} color="var(--accent-primary)" />}
            <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
            <kbd style={{ fontSize: '0.65rem', opacity: 0.65, border: '1px solid var(--border-color)', borderRadius: '3px', padding: '0.05rem 0.3rem', marginLeft: '0.15rem' }}>T</kbd>
          </button>

          {/* Quick Shortcuts Trigger */}
          <button
            onClick={() => setShowShortcuts(prev => !prev)}
            title="View keyboard shortcut cheat-sheet"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border-color)',
              borderRadius: '9999px',
              padding: '0.4rem 0.75rem',
              color: 'var(--text-muted)',
              fontSize: '0.82rem',
              cursor: 'pointer'
            }}
          >
            <HelpCircle size={15} color="var(--accent-cyan)" />
            <span>Shortcuts</span>
          </button>

          {showShortcuts && (
            <div
              style={{
                position: 'absolute',
                top: '4.2rem',
                right: '1rem',
                background: 'var(--bg-card)',
                border: '1px solid var(--border-highlight)',
                borderRadius: 'var(--radius-sm)',
                boxShadow: '0 12px 30px rgba(0,0,0,0.3)',
                padding: '1.25rem',
                zIndex: 1000,
                width: '260px',
                fontSize: '0.85rem'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
                <strong style={{ fontSize: '0.9rem' }}>Keyboard Shortcuts</strong>
                <button onClick={() => setShowShortcuts(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                  <X size={15} />
                </button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Toggle Theme</span>
                  <kbd style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '4px', padding: '0.1rem 0.4rem', fontSize: '0.75rem' }}>T</kbd>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Close Modals</span>
                  <kbd style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '4px', padding: '0.1rem 0.4rem', fontSize: '0.75rem' }}>Esc</kbd>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Print Invoices</span>
                  <kbd style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '4px', padding: '0.1rem 0.4rem', fontSize: '0.75rem' }}>Ctrl+P</kbd>
                </div>
              </div>
            </div>
          )}

          {/* Role Switcher */}
          <div style={{ display: 'flex', alignItems: 'center', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '0.25rem 0.5rem' }}>
            <Sparkles size={14} color="var(--accent-amber)" style={{ marginRight: '0.35rem' }} />
            <select 
              value={currentUser.role === 'user' ? 'customer' : currentUser.role}
              title="Switch portal view between Customer, Admin, and Mechanic modes"
              onChange={(e) => {
                switchRole(e.target.value);
                if (e.target.value === 'admin') setActiveTab('admin');
                else if (e.target.value === 'mechanic') setActiveTab('mechanic_dash');
                else setActiveTab('dashboard');
              }}
              style={{
                background: 'transparent',
                color: 'var(--text-main)',
                border: 'none',
                outline: 'none',
                fontWeight: 600,
                fontSize: '0.82rem',
                cursor: 'pointer'
              }}
            >
              <option value="customer">Role: Customer</option>
              <option value="admin">Role: Admin</option>
              <option value="mechanic">Role: Mechanic</option>
            </select>
          </div>

          {/* Real-time Clock & Dynamic Greeting Pill */}
          {timeStr && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', padding: '0.35rem 0.75rem', borderRadius: '9999px', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }} title={`${getGreeting()}, ${currentUser.name}!`}>
              <Clock size={13} color="var(--accent-primary)" />
              <span style={{ color: 'var(--text-main)' }}>{timeStr}</span>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-subtle)' }}>• {getGreeting()}</span>
            </div>
          )}

          {/* User Badge */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'var(--bg-card)', border: '1px solid var(--border-color)', padding: '0.35rem 0.85rem', borderRadius: '9999px', boxShadow: '0 2px 8px rgba(0,0,0,0.15)' }}>
            <User size={16} color="var(--accent-cyan)" />
            <span style={{ fontSize: '0.85rem', fontWeight: 700 }}>{currentUser.name}</span>
            <span style={{ fontSize: '0.68rem', padding: '0.1rem 0.4rem', borderRadius: '4px', background: 'var(--gradient-primary)', color: '#fff', fontWeight: 800, textTransform: 'uppercase' }}>
              {currentUser.role}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};
