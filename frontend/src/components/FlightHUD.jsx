import React, { useState, useEffect } from 'react';
import { Shield, Sparkles, Terminal, AlertTriangle, ShieldCheck, Compass } from 'lucide-react';

export default function FlightHUD({ isOpen, onClose, booking }) {
  if (!isOpen) return null;

  const [stage, setStage] = useState('ignition'); // 'ignition' | 'thrust' | 'orbit' | 'complete'
  const [countdown, setCountdown] = useState(5);
  const [checks, setChecks] = useState({
    pressure: false,
    navigation: false,
    thruster: false,
  });
  
  // Telemetry indicators
  const [telemetry, setTelemetry] = useState({
    speed: 0, // km/h
    altitude: 0, // km
    gForce: 1.0,
  });

  // Countdown countdown ticker
  useEffect(() => {
    if (stage !== 'ignition') return;

    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      // Transition to thrust stage automatically after checks are passed
      const allPassed = Object.values(checks).every(v => v === true);
      if (allPassed) {
        setStage('thrust');
      } else {
        // Reset countdown to wait for user checklists checks
        setCountdown(5);
      }
    }
  }, [countdown, stage, checks]);

  // Thrust trajectory updates loop
  useEffect(() => {
    if (stage !== 'thrust') return;

    const interval = setInterval(() => {
      setTelemetry((prev) => {
        const nextSpeed = prev.speed + 1400;
        const nextAlt = prev.altitude + 15;
        const nextG = Math.min(4.5, prev.gForce + 0.15);

        if (nextAlt >= 220) {
          clearInterval(interval);
          setStage('orbit');
        }

        return {
          speed: nextSpeed,
          altitude: nextAlt,
          gForce: nextG,
        };
      });
    }, 150);

    return () => clearInterval(interval);
  }, [stage]);

  // Orbit stabilization loop
  useEffect(() => {
    if (stage !== 'orbit') return;

    const interval = setInterval(() => {
      setTelemetry((prev) => {
        // Decay G-Force back to selected booking preference or zero
        const targetG = booking?.gravity_pref ? parseFloat(booking.gravity_pref) : 0.0;
        const nextG = prev.gForce > targetG 
          ? Math.max(targetG, prev.gForce - 0.2) 
          : prev.gForce;
        
        // Stabilize velocity around orbital speeds (e.g. 27,600 km/h)
        const nextSpeed = prev.speed > 27600 
          ? Math.max(27600, prev.speed - 300) 
          : Math.min(27600, prev.speed + 100);

        return {
          ...prev,
          speed: nextSpeed,
          gForce: parseFloat(nextG.toFixed(2)),
        };
      });
    }, 100);

    return () => clearInterval(interval);
  }, [stage, booking]);

  const allPassed = Object.values(checks).every(v => v === true);

  return (
    <div style={styles.overlay}>
      <div className="glass-panel pulse-border" style={styles.hudContainer}>
        {/* Top HUD Frame Header */}
        <div style={styles.hudHeader}>
          <div style={styles.hudLogo}>
            <Terminal size={18} color="var(--color-primary)" />
            <span>SOLARI FLIGHT SIMULATOR HUD v4.0</span>
          </div>
          <span style={styles.destinationTag}>
            DESTINATION: {booking?.destination || 'ORBIT'}
          </span>
        </div>

        {/* HUD Center Workspace */}
        <div style={styles.hudCore}>
          {stage === 'ignition' && (
            <div style={styles.ignitionView}>
              <h2 style={styles.hudTitle}>PRE-FLIGHT LAUNCH CHECKLIST</h2>
              <p style={styles.hudDesc}>Awaiting manual commander authorization check before reactor ignition.</p>

              <div style={styles.checklist}>
                <div 
                  onClick={() => setChecks(p => ({ ...p, pressure: !p.pressure }))}
                  style={{ ...styles.checkItem, borderColor: checks.pressure ? 'var(--color-success)' : 'rgba(255, 255, 255, 0.05)' }}
                >
                  <div style={{ ...styles.checkbox, backgroundColor: checks.pressure ? 'var(--color-success)' : 'transparent' }}>
                    {checks.pressure && <CheckCircleIcon />}
                  </div>
                  <div>
                    <h4>Cabin Pressurization Check</h4>
                    <p>Hermetic seal verification and nitrogen balance</p>
                  </div>
                </div>

                <div 
                  onClick={() => setChecks(p => ({ ...p, navigation: !p.navigation }))}
                  style={{ ...styles.checkItem, borderColor: checks.navigation ? 'var(--color-success)' : 'rgba(255, 255, 255, 0.05)' }}
                >
                  <div style={{ ...styles.checkbox, backgroundColor: checks.navigation ? 'var(--color-success)' : 'transparent' }}>
                    {checks.navigation && <CheckCircleIcon />}
                  </div>
                  <div>
                    <h4>Stellar Navigation Matrix</h4>
                    <p>Gyroscopic sync to escape trajectory guidelines</p>
                  </div>
                </div>

                <div 
                  onClick={() => setChecks(p => ({ ...p, thruster: !p.thruster }))}
                  style={{ ...styles.checkItem, borderColor: checks.thruster ? 'var(--color-success)' : 'rgba(255, 255, 255, 0.05)' }}
                >
                  <div style={{ ...styles.checkbox, backgroundColor: checks.thruster ? 'var(--color-success)' : 'transparent' }}>
                    {checks.thruster && <CheckCircleIcon />}
                  </div>
                  <div>
                    <h4>Deuterium Thruster Pre-heat</h4>
                    <p>Core reactor heating calibration at 1.2M Kelvin</p>
                  </div>
                </div>
              </div>

              <div style={styles.countdownBox}>
                {allPassed ? (
                  <h3 style={{ color: 'var(--color-success)', textShadow: '0 0 10px rgba(0,255,170,0.3)' }}>
                    IGNITION READY - T-MINUS {countdown}S
                  </h3>
                ) : (
                  <h3 style={{ color: 'var(--color-danger)' }}>
                    AWAITING CRITICAL SYSTEMS APPROVAL
                  </h3>
                )}
              </div>
            </div>
          )}

          {stage === 'thrust' && (
            <div style={styles.simulationView}>
              <h2 style={{ ...styles.hudTitle, color: 'var(--color-accent)' }}>ATMOSPHERIC ESCAPE SEQUENCE</h2>
              <p style={styles.hudDesc}>Shuttle ascending. Main boosters burning at 104% thrust.</p>

              <div style={styles.telemetryDashboard}>
                <div style={styles.gauge}>
                  <span>VELOCITY</span>
                  <h3>{telemetry.speed.toLocaleString()} km/h</h3>
                </div>
                <div style={styles.gauge}>
                  <span>ALTITUDE</span>
                  <h3>{telemetry.altitude.toLocaleString()} km</h3>
                </div>
                <div style={styles.gauge}>
                  <span>ACCELERATION G-FORCE</span>
                  <h3 style={{ color: telemetry.gForce > 3 ? 'var(--color-danger)' : '#fff' }}>
                    {telemetry.gForce.toFixed(2)} G
                  </h3>
                </div>
              </div>

              <div style={styles.loadingBarContainer}>
                <div style={{ ...styles.loadingBar, width: `${Math.min(100, (telemetry.altitude / 220) * 100)}%` }} />
              </div>
              <span style={styles.loadingLabel}>PENETRATING EXOSPHERE...</span>
            </div>
          )}

          {stage === 'orbit' && (
            <div style={styles.orbitView}>
              <h2 style={{ ...styles.hudTitle, color: 'var(--color-success)', textShadow: '0 0 12px rgba(0,255,170,0.3)' }}>
                ORBIT STABILIZED AND LOCKED
              </h2>
              <p style={styles.hudDesc}>Escaped Earth pull. Gravity simulation set to requested {booking?.gravity_pref}G preference.</p>

              <div style={styles.telemetryDashboard}>
                <div style={styles.gauge}>
                  <span>ORBIT SPEED</span>
                  <h3>{telemetry.speed.toLocaleString()} km/h</h3>
                </div>
                <div style={styles.gauge}>
                  <span>ALTITUDE PROFILE</span>
                  <h3>{telemetry.altitude.toLocaleString()} km (Nominal)</h3>
                </div>
                <div style={styles.gauge}>
                  <span>CABIN INERTIA</span>
                  <h3>{telemetry.gForce.toFixed(2)} G</h3>
                </div>
              </div>

              <div style={styles.successMessageCard} className="glass-card">
                <ShieldCheck size={28} color="var(--color-success)" />
                <div>
                  <h4>SHUTTLE EN-ROUTE TO {booking?.destination?.toUpperCase()}</h4>
                  <p>Estimated arrival window: Q3 2026. Cabin oxygen recycling verified.</p>
                </div>
              </div>

              <button onClick={() => setStage('complete')} className="btn-primary" style={styles.completeBtn}>
                TERMINATE INTERFACE SECTOR
              </button>
            </div>
          )}

          {stage === 'complete' && (
            <div style={styles.completeView}>
              <Sparkles size={48} color="var(--color-primary)" />
              <h2 style={styles.hudTitle}>SIMULATOR SHUTDOWN COMPLETE</h2>
              <p style={styles.hudDesc}>The cockpit dashboard sector has been closed safely. Transmitting metrics log to crew core.</p>
              <button onClick={onClose} className="btn-secondary" style={{ marginTop: '15px' }}>
                RETURN TO CREW HUB
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function CheckCircleIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="4">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

const styles = {
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(3, 4, 8, 0.95)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
    padding: '20px',
  },
  hudContainer: {
    width: '100%',
    maxWidth: '700px',
    padding: '30px',
    borderRadius: '16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
    borderColor: 'var(--color-primary)',
    background: '#04060d',
    boxShadow: '0 0 35px rgba(0, 242, 254, 0.12)',
  },
  hudHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottom: '1px solid rgba(0, 242, 254, 0.2)',
    paddingBottom: '15px',
  },
  hudLogo: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '0.8rem',
    fontWeight: '700',
    color: 'var(--color-primary)',
    letterSpacing: '1px',
  },
  destinationTag: {
    fontSize: '0.75rem',
    color: 'var(--color-accent)',
    fontWeight: '700',
    border: '1px solid var(--color-accent)',
    padding: '4px 8px',
    borderRadius: '4px',
  },
  hudCore: {
    minHeight: '340px',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
  },
  hudTitle: {
    fontSize: '1.4rem',
    fontWeight: '800',
    color: '#fff',
    textAlign: 'center',
    marginBottom: '8px',
  },
  hudDesc: {
    fontSize: '0.85rem',
    color: 'var(--color-text-muted)',
    textAlign: 'center',
    marginBottom: '20px',
  },
  checklist: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    maxWidth: '460px',
    margin: '0 auto w-100',
  },
  checkItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '14px',
    padding: '12px 16px',
    background: 'rgba(255, 255, 255, 0.01)',
    border: '1px solid',
    borderRadius: '10px',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  checkbox: {
    width: '20px',
    height: '20px',
    borderRadius: '4px',
    border: '2px solid rgba(255,255,255,0.1)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  countdownBox: {
    textAlign: 'center',
    marginTop: '25px',
  },
  simulationView: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '15px',
  },
  telemetryDashboard: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '15px',
    width: '100%',
    margin: '10px 0',
  },
  gauge: {
    background: 'rgba(255, 255, 255, 0.02)',
    border: '1px solid rgba(255, 255, 255, 0.05)',
    borderRadius: '10px',
    padding: '16px 12px',
    textAlign: 'center',
    '& span': {
      fontSize: '0.55rem',
      color: 'var(--color-text-muted)',
      letterSpacing: '0.5px',
      display: 'block',
      marginBottom: '6px',
    },
    '& h3': {
      fontSize: '1.15rem',
      fontWeight: '700',
    }
  },
  loadingBarContainer: {
    width: '100%',
    height: '6px',
    background: 'rgba(255,255,255,0.05)',
    borderRadius: '3px',
    overflow: 'hidden',
    marginTop: '15px',
  },
  loadingBar: {
    height: '100%',
    background: 'linear-gradient(90deg, var(--color-primary), var(--color-secondary))',
    transition: 'width 0.15s ease',
  },
  loadingLabel: {
    fontSize: '0.65rem',
    color: 'var(--color-primary)',
    fontWeight: '700',
    marginTop: '8px',
    letterSpacing: '1px',
    animation: 'pulse 1.5s infinite',
  },
  orbitView: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '20px',
  },
  successMessageCard: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    padding: '16px 20px',
    borderRadius: '10px',
    width: '100%',
    border: '1px solid rgba(0, 255, 170, 0.2)',
    background: 'rgba(0, 255, 170, 0.02)',
    textAlign: 'left',
    '& h4': {
      fontSize: '0.85rem',
      fontWeight: '700',
      color: 'var(--color-success)',
    },
    '& p': {
      fontSize: '0.75rem',
      color: 'var(--color-text-muted)',
    }
  },
  completeBtn: {
    width: '100%',
    marginTop: '10px',
  },
  completeView: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '15px',
    textAlign: 'center',
  },
};
