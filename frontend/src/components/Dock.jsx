import React from 'react';
import { Home, Compass, Cpu, LayoutDashboard, LogIn, LogOut, User, Sparkles } from 'lucide-react';

export default function Dock({ activeTab, setActiveTab, user, onLogout, onOpenAuth }) {
  const menuItems = [
    { id: 'home', label: 'Launch Pad', icon: Home },
    { id: 'booking', label: 'Orbital Travel', icon: Compass },
    { id: 'builder', label: 'Habitat Configurator', icon: Cpu },
    { id: 'dashboard', label: 'Crew Hub', icon: LayoutDashboard },
  ];

  return (
    <div className="glass-panel" style={styles.dock}>
      {/* Brand Logo */}
      <div style={styles.brand}>
        <div style={styles.logoCircle}>
          <Sparkles size={20} color="var(--color-primary)" />
        </div>
        <span style={styles.brandName}>SOLARI</span>
      </div>

      {/* Navigation Items */}
      <div style={styles.navGroup}>
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              style={{
                ...styles.navButton,
                ...(isActive ? styles.navActive : {}),
              }}
              title={item.label}
            >
              <Icon size={20} color={isActive ? 'var(--color-primary)' : 'var(--color-text-muted)'} />
              <span
                style={{
                  ...styles.navLabel,
                  color: isActive ? 'var(--color-text-primary)' : 'var(--color-text-muted)',
                }}
              >
                {item.label}
              </span>
              {isActive && <div style={styles.activeIndicator} />}
            </button>
          );
        })}
      </div>

      {/* User Section at Bottom */}
      <div style={styles.userSection}>
        {user ? (
          <div style={styles.userInfo}>
            <div style={styles.avatar}>
              <User size={16} color="var(--color-secondary)" />
            </div>
            <div style={styles.userDetails}>
              <p style={styles.username}>{user.username}</p>
              <p style={styles.role}>{user.id === 'guest' ? 'CADET (GUEST)' : 'COMMANDER'}</p>
            </div>
            <button onClick={onLogout} style={styles.logoutBtn} title="Deauthorize Clearance">
              <LogOut size={16} color="var(--color-danger)" />
            </button>
          </div>
        ) : (
          <button onClick={onOpenAuth} style={styles.loginBtn}>
            <LogIn size={18} style={{ marginRight: 8 }} />
            <span>AUTHORIZE Clear</span>
          </button>
        )}
      </div>
    </div>
  );
}

const styles = {
  dock: {
    width: '260px',
    height: 'calc(100vh - 40px)',
    margin: '20px 0 20px 20px',
    borderRadius: '16px',
    padding: '24px 16px',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    zIndex: 100,
    borderRight: '1px solid var(--color-border)',
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    paddingLeft: '8px',
    marginBottom: '30px',
  },
  logoCircle: {
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    background: 'rgba(0, 242, 254, 0.08)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: '1px solid rgba(0, 242, 254, 0.2)',
  },
  brandName: {
    fontFamily: 'var(--font-display)',
    fontWeight: '800',
    fontSize: '1.25rem',
    letterSpacing: '2px',
    background: 'linear-gradient(90deg, var(--color-primary) 0%, var(--color-secondary) 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  navGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    flex: 1,
  },
  navButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '14px',
    padding: '12px 14px',
    background: 'transparent',
    border: 'none',
    borderRadius: '10px',
    cursor: 'pointer',
    width: '100%',
    textAlign: 'left',
    transition: 'all 0.2s ease',
    position: 'relative',
  },
  navActive: {
    background: 'rgba(0, 242, 254, 0.06)',
    border: '1px solid rgba(0, 242, 254, 0.1)',
  },
  navLabel: {
    fontFamily: 'var(--font-display)',
    fontWeight: '500',
    fontSize: '0.95rem',
  },
  activeIndicator: {
    position: 'absolute',
    left: '0',
    top: '25%',
    height: '50%',
    width: '3px',
    background: 'var(--color-primary)',
    borderRadius: '0 4px 4px 0',
    boxShadow: '0 0 10px var(--color-primary)',
  },
  userSection: {
    borderTop: '1px solid rgba(255, 255, 255, 0.05)',
    paddingTop: '20px',
  },
  userInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    background: 'rgba(255, 255, 255, 0.02)',
    padding: '8px 10px',
    borderRadius: '10px',
    border: '1px solid rgba(255, 255, 255, 0.03)',
  },
  avatar: {
    width: '30px',
    height: '30px',
    borderRadius: '50%',
    background: 'rgba(142, 45, 226, 0.15)',
    border: '1px solid rgba(142, 45, 226, 0.3)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  userDetails: {
    flex: 1,
    overflow: 'hidden',
  },
  username: {
    fontSize: '0.85rem',
    fontWeight: '600',
    color: 'var(--color-text-primary)',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  role: {
    fontSize: '0.65rem',
    color: 'var(--color-text-muted)',
    letterSpacing: '0.5px',
  },
  logoutBtn: {
    background: 'transparent',
    border: 'none',
    cursor: 'pointer',
    padding: '4px',
    borderRadius: '6px',
    transition: 'background 0.2s',
  },
  loginBtn: {
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'rgba(0, 242, 254, 0.08)',
    border: '1px solid var(--color-primary)',
    color: 'var(--color-primary)',
    borderRadius: '10px',
    padding: '10px 14px',
    fontFamily: 'var(--font-display)',
    fontWeight: '600',
    fontSize: '0.85rem',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
  },
};
