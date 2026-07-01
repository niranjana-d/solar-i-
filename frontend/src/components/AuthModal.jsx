import React, { useState } from 'react';
import { LogIn, UserPlus, Sparkles, UserCheck, AlertTriangle } from 'lucide-react';

export default function AuthModal({ isOpen, onClose, onAuthSuccess }) {
  if (!isOpen) return null;

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const endpoint = mode === 'login' ? 'login' : 'register';
    const payload = mode === 'login' 
      ? { email, password } 
      : { username, email, password };

    try {
      const response = await fetch(`http://localhost:5002/api/auth/${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Authentication failed');
      }

      // Store credentials
      localStorage.setItem('solari_token', data.token);
      localStorage.setItem('solari_user', JSON.stringify(data.user));
      
      onAuthSuccess(data.user, data.token);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGuestMode = () => {
    const guestUser = { id: 'guest', username: 'Guest Explorer', email: 'guest@solari.space' };
    localStorage.setItem('solari_token', 'guest_token');
    localStorage.setItem('solari_user', JSON.stringify(guestUser));
    onAuthSuccess(guestUser, 'guest_token');
    onClose();
  };

  return (
    <div style={styles.overlay}>
      <div className="glass-panel pulse-border" style={styles.modal}>
        <div style={styles.header}>
          <div style={styles.logoContainer}>
            <Sparkles size={24} color="var(--color-primary)" />
            <h2 style={styles.logoText}>SOLARI IDENTITY CHECK</h2>
          </div>
          <p style={styles.subtitle}>Galactic Clearance Verification</p>
        </div>

        {error && (
          <div style={styles.errorBox}>
            <AlertTriangle size={18} color="var(--color-danger)" style={{ marginRight: 8 }} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={styles.form}>
          {mode === 'register' && (
            <div style={styles.inputGroup}>
              <label style={styles.label}>OPERATOR CODE (USERNAME)</label>
              <input
                type="text"
                className="glass-input"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. AstroComrade"
                required
              />
            </div>
          )}

          <div style={styles.inputGroup}>
            <label style={styles.label}>SECURE COMMS EMAIL</label>
            <input
              type="email"
              className="glass-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="operator@orbit.net"
              required
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>CRYPTO DECRYPTION PASSCODE</label>
            <input
              type="password"
              className="glass-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          <button type="submit" className="btn-primary" disabled={loading} style={styles.submitBtn}>
            {loading ? (
              'ESTABLISHING COMM LINK...'
            ) : mode === 'login' ? (
              <div style={styles.btnContent}><LogIn size={18} /> INITIALIZE INTERFACE</div>
            ) : (
              <div style={styles.btnContent}><UserPlus size={18} /> REGISTER FLIGHT PROTOCOL</div>
            )}
          </button>
        </form>

        <div style={styles.switchMode}>
          {mode === 'login' ? (
            <p>
              New Cadet?{' '}
              <span onClick={() => setMode('register')} style={styles.link}>
                Request Clearance Code
              </span>
            </p>
          ) : (
            <p>
              Have clearance?{' '}
              <span onClick={() => setMode('login')} style={styles.link}>
                Verify Credentials
              </span>
            </p>
          )}
        </div>

        <div style={styles.divider}>
          <span style={styles.dividerLine}></span>
          <span style={styles.dividerText}>OR</span>
          <span style={styles.dividerLine}></span>
        </div>

        <button onClick={handleGuestMode} className="btn-secondary" style={styles.guestBtn}>
          <UserCheck size={18} style={{ marginRight: 8 }} /> BYPASS SECURE ACCESS (GUEST MODE)
        </button>
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(3, 4, 8, 0.85)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
    padding: '20px',
  },
  modal: {
    width: '100%',
    maxWidth: '440px',
    padding: '30px',
    borderRadius: '16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  header: {
    textAlign: 'center',
    borderBottom: '1px solid rgba(0, 242, 254, 0.1)',
    paddingBottom: '15px',
  },
  logoContainer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '10px',
    marginBottom: '6px',
  },
  logoText: {
    fontSize: '1.25rem',
    fontWeight: '700',
    color: 'var(--color-primary)',
    textShadow: '0 0 10px var(--color-primary-glow)',
  },
  subtitle: {
    fontSize: '0.8rem',
    color: 'var(--color-text-muted)',
    letterSpacing: '1px',
    textTransform: 'uppercase',
  },
  errorBox: {
    display: 'flex',
    alignItems: 'center',
    background: 'rgba(255, 71, 87, 0.15)',
    border: '1px solid var(--color-danger)',
    borderRadius: '8px',
    padding: '10px 14px',
    color: 'var(--color-text-primary)',
    fontSize: '0.85rem',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  label: {
    fontSize: '0.7rem',
    fontWeight: '600',
    color: 'var(--color-text-muted)',
    letterSpacing: '1px',
  },
  submitBtn: {
    width: '100%',
    marginTop: '10px',
  },
  btnContent: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
  },
  switchMode: {
    textAlign: 'center',
    fontSize: '0.85rem',
    color: 'var(--color-text-muted)',
  },
  link: {
    color: 'var(--color-primary)',
    cursor: 'pointer',
    fontWeight: '500',
    textDecoration: 'underline',
  },
  divider: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '10px',
    color: 'var(--color-text-muted)',
    fontSize: '0.75rem',
    margin: '5px 0',
  },
  dividerLine: {
    flex: 1,
    height: '1px',
    background: 'rgba(255, 255, 255, 0.05)',
  },
  dividerText: {
    color: 'var(--color-text-muted)',
    fontWeight: '600',
  },
  guestBtn: {
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
};
