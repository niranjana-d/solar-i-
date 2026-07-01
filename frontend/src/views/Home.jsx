import React, { useState } from 'react';
import { Compass, Cpu, Radio, Shield, Globe, Award, Zap } from 'lucide-react';

export default function Home({ setActiveTab, setTargetDestination }) {
  const [hoveredOrbit, setHoveredOrbit] = useState(null);

  const handleOrbitClick = (dest) => {
    setTargetDestination(dest);
    setActiveTab('booking');
  };

  return (
    <div style={styles.container}>
      {/* Immersive Heading Banner */}
      <div className="glass-panel" style={styles.banner}>
        <div style={styles.bannerInfo}>
          <div style={styles.tag}>
            <Radio size={14} color="var(--color-primary)" style={{ animation: 'pulse 1.5s infinite' }} />
            <span>SOLARI LAUNCH COMMAND ACTIVE</span>
          </div>
          <h1 style={styles.bannerTitle}>EXPAND YOUR BOUNDARIES BEYOND EARTH</h1>
          <p style={styles.bannerDesc}>
            Reserve custom space travel flights and design state-of-the-art modular space habitats in orbit, 
            on the Moon, or across the red deserts of Mars.
          </p>
          <div style={styles.bannerActions}>
            <button onClick={() => handleOrbitClick('Moon')} className="btn-primary" style={styles.ctaBtn}>
              <Compass size={18} style={{ marginRight: 8 }} /> INITIATE RESERVATION
            </button>
            <button onClick={() => setActiveTab('builder')} className="btn-secondary" style={styles.secBtn}>
              <Cpu size={18} style={{ marginRight: 8 }} /> CUSTOM HABITAT CANVAS
            </button>
          </div>
        </div>
      </div>

      {/* Interactive SVG Solar Orbits */}
      <div className="glass-panel" style={styles.orbitPanel}>
        <h3 style={styles.orbitTitle}>SELECT GALACTIC DESTINATION</h3>
        <p style={styles.orbitDesc}>Hover over an orbital node to view metrics. Click node to initiate shuttle flight booking.</p>
        
        <div style={styles.canvasContainer}>
          <svg viewBox="0 0 800 400" style={styles.svgCanvas}>
            {/* Defs for gradients & glows */}
            <defs>
              <radialGradient id="sunGradient" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#fff" />
                <stop offset="20%" stopColor="#ffb900" />
                <stop offset="100%" stopColor="transparent" />
              </radialGradient>
              <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="6" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>

            {/* Central Sun */}
            <circle cx="100" cy="200" r="50" fill="url(#sunGradient)" opacity="0.8" />
            <circle cx="100" cy="200" r="10" fill="#fff" filter="url(#glow)" />

            {/* Earth/LEO Orbit */}
            <ellipse cx="100" cy="200" rx="200" ry="100" fill="none" stroke="rgba(0, 242, 254, 0.15)" strokeWidth="1.5" />
            {/* LEO Node */}
            <g 
              onClick={() => handleOrbitClick('LEO')}
              onMouseEnter={() => setHoveredOrbit('LEO')}
              onMouseLeave={() => setHoveredOrbit(null)}
              style={{ cursor: 'pointer' }}
            >
              <ellipse cx="100" cy="200" rx="200" ry="100" fill="none" stroke="var(--color-primary)" strokeWidth={hoveredOrbit === 'LEO' ? '3' : '0'} filter="url(#glow)" opacity="0.3" />
              <circle cx="300" cy="200" r={hoveredOrbit === 'LEO' ? '14' : '10'} fill="#00f2fe" filter="url(#glow)" style={styles.nodeTransition} />
              <text x="300" y="235" fill="#fff" fontSize="11" fontFamily="var(--font-display)" textAnchor="middle" fontWeight="bold">LOW EARTH ORBIT (LEO)</text>
            </g>

            {/* Moon Orbit */}
            <ellipse cx="100" cy="200" rx="380" ry="160" fill="none" stroke="rgba(142, 45, 226, 0.15)" strokeWidth="1.5" />
            {/* Moon Node */}
            <g 
              onClick={() => handleOrbitClick('Moon')}
              onMouseEnter={() => setHoveredOrbit('Moon')}
              onMouseLeave={() => setHoveredOrbit(null)}
              style={{ cursor: 'pointer' }}
            >
              <ellipse cx="100" cy="200" rx="380" ry="160" fill="none" stroke="var(--color-secondary)" strokeWidth={hoveredOrbit === 'Moon' ? '3' : '0'} filter="url(#glow)" opacity="0.3" />
              <circle cx="480" cy="200" r={hoveredOrbit === 'Moon' ? '16' : '12'} fill="#8e2de2" filter="url(#glow)" style={styles.nodeTransition} />
              <text x="480" y="240" fill="#fff" fontSize="11" fontFamily="var(--font-display)" textAnchor="middle" fontWeight="bold">LUNAR OUTPOST</text>
            </g>

            {/* Mars Orbit */}
            <ellipse cx="100" cy="200" rx="580" ry="220" fill="none" stroke="rgba(255, 159, 67, 0.15)" strokeWidth="1.5" />
            {/* Mars Node */}
            <g 
              onClick={() => handleOrbitClick('Mars')}
              onMouseEnter={() => setHoveredOrbit('Mars')}
              onMouseLeave={() => setHoveredOrbit(null)}
              style={{ cursor: 'pointer' }}
            >
              <ellipse cx="100" cy="200" rx="580" ry="220" fill="none" stroke="var(--color-accent)" strokeWidth={hoveredOrbit === 'Mars' ? '3' : '0'} filter="url(#glow)" opacity="0.3" />
              <circle cx="680" cy="200" r={hoveredOrbit === 'Mars' ? '18' : '14'} fill="#ff9f43" filter="url(#glow)" style={styles.nodeTransition} />
              <text x="680" y="245" fill="#fff" fontSize="11" fontFamily="var(--font-display)" textAnchor="middle" fontWeight="bold">MARTIAN COLONY</text>
            </g>
          </svg>

          {/* Dynamic Orbit Detail overlay card */}
          {hoveredOrbit && (
            <div className="glass-panel" style={styles.hoverOverlay}>
              <h4 style={styles.overlayTitle}>
                {hoveredOrbit === 'LEO' && 'LOW EARTH ORBIT'}
                {hoveredOrbit === 'Moon' && 'LUNAR OUTPOST (ARTEMIS)'}
                {hoveredOrbit === 'Mars' && 'MARTIAN UTOPIA PLAINS'}
              </h4>
              <div style={styles.overlayMeta}>
                <div>
                  <span style={styles.overlayLabel}>TRANSIT TIME</span>
                  <p style={styles.overlayVal}>
                    {hoveredOrbit === 'LEO' && '90 Minutes'}
                    {hoveredOrbit === 'Moon' && '3 Days'}
                    {hoveredOrbit === 'Mars' && '6 Months'}
                  </p>
                </div>
                <div>
                  <span style={styles.overlayLabel}>BASE COST</span>
                  <p style={styles.overlayVal}>
                    {hoveredOrbit === 'LEO' && '$250,000'}
                    {hoveredOrbit === 'Moon' && '$850,000'}
                    {hoveredOrbit === 'Mars' && '$8,500,000'}
                  </p>
                </div>
                <div>
                  <span style={styles.overlayLabel}>TERRAIN / ENV</span>
                  <p style={styles.overlayVal}>
                    {hoveredOrbit === 'LEO' && 'Microgravity (Zero-G)'}
                    {hoveredOrbit === 'Moon' && 'Regolith (0.16G)'}
                    {hoveredOrbit === 'Mars' && 'Iron oxide (0.38G)'}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Grid of status metrics & telemetry indicators */}
      <div style={styles.metricsGrid}>
        <div className="glass-card" style={styles.metricCard}>
          <div style={styles.metricHeader}>
            <Shield size={20} color="var(--color-primary)" />
            <span>SOLARI RADIATION SHIELDING</span>
          </div>
          <h3>STABLE (99.98% COV)</h3>
          <p>Ionospheric radiation levels are within nominal tolerances for all launch trajectories.</p>
        </div>

        <div className="glass-card" style={styles.metricCard}>
          <div style={styles.metricHeader}>
            <Globe size={20} color="var(--color-secondary)" />
            <span>ORBITAL TRAFFIC INDEX</span>
          </div>
          <h3>LIGHT (14 FLIGHTS/DAY)</h3>
          <p>Launch corridors through LEO are currently cleared with zero delays on entry routes.</p>
        </div>

        <div className="glass-card" style={styles.metricCard}>
          <div style={styles.metricHeader}>
            <Zap size={20} color="var(--color-accent)" />
            <span>SOLAR WEATHER REPORT</span>
          </div>
          <h3>NOMINAL (KP-INDEX: 2)</h3>
          <p>Minimal coronal mass ejection risk detected. Safe windows open for deep space travel.</p>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '30px',
    maxWidth: '1200px',
    margin: '0 auto',
  },
  banner: {
    padding: '40px',
    borderRadius: '16px',
    background: 'radial-gradient(ellipse at top right, rgba(0, 242, 254, 0.08), transparent 50%), var(--color-bg-panel)',
  },
  bannerInfo: {
    maxWidth: '750px',
  },
  tag: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '0.75rem',
    fontWeight: '700',
    color: 'var(--color-primary)',
    letterSpacing: '1.5px',
    textTransform: 'uppercase',
    marginBottom: '15px',
  },
  bannerTitle: {
    fontSize: '2.5rem',
    fontWeight: '800',
    marginBottom: '15px',
    lineHeight: '1.2',
    background: 'linear-gradient(135deg, #fff 40%, #a2b9bc 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  bannerDesc: {
    fontSize: '1rem',
    color: 'var(--color-text-muted)',
    lineHeight: '1.6',
    marginBottom: '25px',
  },
  bannerActions: {
    display: 'flex',
    gap: '15px',
    flexWrap: 'wrap',
  },
  ctaBtn: {
    display: 'flex',
    alignItems: 'center',
  },
  secBtn: {
    display: 'flex',
    alignItems: 'center',
  },
  orbitPanel: {
    padding: '30px',
    borderRadius: '16px',
    position: 'relative',
  },
  orbitTitle: {
    fontSize: '1.5rem',
    fontWeight: '700',
    marginBottom: '6px',
    color: 'var(--color-primary)',
  },
  orbitDesc: {
    fontSize: '0.9rem',
    color: 'var(--color-text-muted)',
    marginBottom: '20px',
  },
  canvasContainer: {
    position: 'relative',
    background: 'radial-gradient(circle at center, rgba(16, 21, 46, 0.2), var(--color-bg-deep))',
    borderRadius: '12px',
    border: '1px solid rgba(255, 255, 255, 0.03)',
    overflow: 'hidden',
  },
  svgCanvas: {
    width: '100%',
    height: 'auto',
    maxHeight: '400px',
  },
  nodeTransition: {
    transition: 'r 0.2s ease, fill 0.2s ease',
  },
  hoverOverlay: {
    position: 'absolute',
    bottom: '20px',
    left: '20px',
    width: '320px',
    padding: '16px',
    borderRadius: '10px',
    pointerEvents: 'none',
    animation: 'fadeIn 0.2s ease-out',
  },
  overlayTitle: {
    fontSize: '0.9rem',
    fontWeight: '700',
    color: 'var(--color-primary)',
    marginBottom: '12px',
    letterSpacing: '0.5px',
  },
  overlayMeta: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '10px',
  },
  overlayLabel: {
    fontSize: '0.55rem',
    color: 'var(--color-text-muted)',
    letterSpacing: '0.5px',
    display: 'block',
    marginBottom: '4px',
  },
  overlayVal: {
    fontSize: '0.75rem',
    fontWeight: '600',
    color: 'var(--color-text-primary)',
  },
  metricsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '20px',
  },
  metricCard: {
    padding: '24px',
    borderRadius: '12px',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  metricHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    fontSize: '0.75rem',
    fontWeight: '700',
    color: 'var(--color-text-muted)',
    letterSpacing: '1px',
  },
};
