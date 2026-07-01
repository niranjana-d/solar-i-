import React, { useState, useEffect } from 'react';
import { ShieldCheck, Compass, Cpu, Heart, CheckCircle2, Play, Users, Globe, Eye } from 'lucide-react';
import FlightHUD from '../components/FlightHUD';

export default function Dashboard({ user, onOpenAuth }) {
  const [bookings, setBookings] = useState([]);
  const [habitats, setHabitats] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hudOpen, setHudOpen] = useState(false);
  const [activeHudBooking, setActiveHudBooking] = useState(null);

  // Fetch data
  const fetchData = async () => {
    if (!user) return;
    setLoading(true);

    if (user.id === 'guest') {
      // Fetch from guest local storage
      const guestBookings = JSON.parse(localStorage.getItem('solari_guest_bookings') || '[]');
      const guestHabitats = JSON.parse(localStorage.getItem('solari_guest_habitats') || '[]');
      setBookings(guestBookings);
      setHabitats(guestHabitats);
      setLoading(false);
      return;
    }

    try {
      const token = localStorage.getItem('solari_token');
      
      const [bookingsRes, habitatsRes] = await Promise.all([
        fetch('http://localhost:5002/api/bookings', {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch('http://localhost:5002/api/habitats', {
          headers: { 'Authorization': `Bearer ${token}` }
        })
      ]);

      const bookingsData = await bookingsRes.json();
      const habitatsData = await habitatsRes.json();

      if (bookingsRes.ok) setBookings(bookingsData);
      if (habitatsRes.ok) setHabitats(habitatsData);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  const handleLaunchSimulator = (booking) => {
    setActiveHudBooking(booking);
    setHudOpen(true);
  };

  // Mock telemetry data
  const telemetryMetrics = [
    { name: 'Cardio Status', value: '72 BPM', color: 'var(--color-success)' },
    { name: 'Blood Hydration', value: '98%', color: 'var(--color-primary)' },
    { name: 'Astronaut G-Training', value: 'Passed (Level 4)', color: 'var(--color-success)' },
    { name: 'Radiation Badge Dose', value: '0.02 mSv (Low)', color: 'var(--color-success)' },
  ];

  if (!user) {
    return (
      <div style={styles.authRequiredContainer} className="glass-panel">
        <Users size={48} color="var(--color-text-muted)" style={{ marginBottom: 15 }} />
        <h2>CREW HUB SECURE PORTAL</h2>
        <p style={{ maxWidth: '400px', margin: '10px 0 20px 0', color: 'var(--color-text-muted)' }}>
          Access to bio-telemetry reports, orbital flight countdowns, and structural blueprints requires secure identity authorization.
        </p>
        <button onClick={onOpenAuth} className="btn-primary">
          AUTHORIZE Clear PROTOCOL
        </button>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {/* Telemetry Summary Cards */}
      <div style={styles.metricsRow}>
        <div className="glass-panel" style={styles.metricCard}>
          <div style={styles.metricHeader}>
            <Heart size={18} color="var(--color-danger)" style={{ animation: 'pulse 1s infinite' }} />
            <span>COMMANDER BIO-TELEMETRY</span>
          </div>
          <div style={styles.bioGrid}>
            {telemetryMetrics.map((m, idx) => (
              <div key={idx} style={styles.bioItem}>
                <span style={styles.bioLabel}>{m.name}</span>
                <p style={{ ...styles.bioValue, color: m.color }}>{m.value}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-panel" style={styles.statsSummaryCard}>
          <div style={styles.statBox}>
            <Compass size={22} color="var(--color-primary)" />
            <div>
              <h3>{bookings.length}</h3>
              <p>Reserved Flights</p>
            </div>
          </div>
          <div style={styles.statBox}>
            <Cpu size={22} color="var(--color-secondary)" />
            <div>
              <h3>{habitats.length}</h3>
              <p>Registered Bases</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main layout split */}
      <div style={styles.splitGrid}>
        {/* Bookings Section */}
        <div style={styles.sectionCol}>
          <div style={styles.sectionHeader}>
            <h3 style={styles.sectionTitle}>FLIGHT MANIFEST RESERVATIONS</h3>
          </div>
          
          {loading ? (
            <p style={styles.loadingText}>Syncing logs...</p>
          ) : bookings.length === 0 ? (
            <div className="glass-card" style={styles.emptyCard}>
              <p>No active flight reservations detected in this sector.</p>
            </div>
          ) : (
            <div style={styles.list}>
              {bookings.map((booking) => (
                <div key={booking.id} className="glass-card" style={styles.itemCard}>
                  <div style={styles.itemHeader}>
                    <h4>{booking.flight_name || 'Galactic Spaceflight'}</h4>
                    <span style={styles.statusBadge}>{booking.status.toUpperCase()}</span>
                  </div>
                  <p style={styles.itemMeta}>Destination: {booking.destination} | Cabin: {booking.cabin_tier}</p>
                  <p style={styles.itemMeta}>Gravity: {booking.gravity_pref}G | Cargo: {booking.payload_kg} kg</p>
                  
                  <div style={styles.itemActions}>
                    <span style={styles.priceTag}>Fare: ${parseFloat(booking.total_price).toLocaleString()}</span>
                    <button 
                      onClick={() => handleLaunchSimulator(booking)}
                      className="btn-primary" 
                      style={styles.launchBtn}
                    >
                      <Play size={12} fill="#fff" style={{ marginRight: 6 }} /> LAUNCH SIMULATOR
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Habitats Section */}
        <div style={styles.sectionCol}>
          <div style={styles.sectionHeader}>
            <h3 style={styles.sectionTitle}>HABITAT BLUEPRINT REGISTRY</h3>
          </div>
          
          {loading ? (
            <p style={styles.loadingText}>Syncing blueprints...</p>
          ) : habitats.length === 0 ? (
            <div className="glass-card" style={styles.emptyCard}>
              <p>No registered modular blueprints detected in the structural database.</p>
            </div>
          ) : (
            <div style={styles.list}>
              {habitats.map((habitat) => (
                <div key={habitat.id} className="glass-card" style={styles.itemCard}>
                  <div style={styles.itemHeader}>
                    <h4>{habitat.name}</h4>
                    <span style={{ ...styles.statusBadge, borderColor: 'var(--color-secondary)', color: 'var(--color-secondary)' }}>
                      {habitat.destination}
                    </span>
                  </div>
                  <div style={styles.habMetrics}>
                    <div>
                      <span>EST. BUDGET</span>
                      <p>${parseFloat(habitat.total_cost).toLocaleString()}</p>
                    </div>
                    <div>
                      <span>POWER CAP</span>
                      <p>{habitat.total_power_draw} kW</p>
                    </div>
                    <div>
                      <span>CREW CAPACITY</span>
                      <p>{habitat.crew_capacity} Slots</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Simulator HUD overlay modal */}
      {hudOpen && (
        <FlightHUD 
          isOpen={hudOpen} 
          onClose={() => {
            setHudOpen(false);
            fetchData(); // Refetch if simulator changes state
          }} 
          booking={activeHudBooking}
        />
      )}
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
  authRequiredContainer: {
    maxWidth: '500px',
    margin: '80px auto',
    padding: '40px 30px',
    textAlign: 'center',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  metricsRow: {
    display: 'grid',
    gridTemplateColumns: '1.8fr 1fr',
    gap: '20px',
  },
  metricCard: {
    padding: '20px',
    borderRadius: '12px',
  },
  metricHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    fontSize: '0.75rem',
    fontWeight: '700',
    color: 'var(--color-text-muted)',
    letterSpacing: '1px',
    borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
    paddingBottom: '10px',
    marginBottom: '15px',
  },
  bioGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '15px',
  },
  bioItem: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  bioLabel: {
    fontSize: '0.65rem',
    color: 'var(--color-text-muted)',
    letterSpacing: '0.5px',
  },
  bioValue: {
    fontSize: '1rem',
    fontWeight: '700',
  },
  statsSummaryCard: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    gap: '20px',
    padding: '20px 24px',
    borderRadius: '12px',
  },
  statBox: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    '& h3': {
      fontSize: '1.5rem',
      fontWeight: '800',
      color: '#fff',
    },
    '& p': {
      fontSize: '0.75rem',
      color: 'var(--color-text-muted)',
    }
  },
  splitGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))',
    gap: '30px',
  },
  sectionCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '15px',
  },
  sectionHeader: {
    borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
    paddingBottom: '8px',
  },
  sectionTitle: {
    fontSize: '1.1rem',
    fontWeight: '700',
    color: '#fff',
    letterSpacing: '0.5px',
  },
  loadingText: {
    color: 'var(--color-text-muted)',
    fontSize: '0.9rem',
  },
  emptyCard: {
    padding: '30px 20px',
    textAlign: 'center',
    color: 'var(--color-text-muted)',
    fontSize: '0.85rem',
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: '15px',
  },
  itemCard: {
    padding: '20px',
    borderRadius: '10px',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  itemHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    '& h4': {
      fontSize: '1rem',
      fontWeight: '600',
      color: '#fff',
    }
  },
  statusBadge: {
    fontSize: '0.6rem',
    fontWeight: '700',
    letterSpacing: '0.5px',
    padding: '3px 8px',
    border: '1px solid var(--color-primary)',
    borderRadius: '4px',
    color: 'var(--color-primary)',
  },
  itemMeta: {
    fontSize: '0.8rem',
    color: 'var(--color-text-muted)',
  },
  itemActions: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: '5px',
    borderTop: '1px solid rgba(255, 255, 255, 0.05)',
    paddingTop: '10px',
  },
  priceTag: {
    fontSize: '0.9rem',
    fontWeight: '700',
    color: 'var(--color-primary)',
  },
  launchBtn: {
    padding: '6px 12px',
    fontSize: '0.75rem',
    display: 'flex',
    alignItems: 'center',
  },
  habMetrics: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '10px',
    borderTop: '1px solid rgba(255, 255, 255, 0.05)',
    paddingTop: '10px',
    marginTop: '5px',
    '& span': {
      fontSize: '0.55rem',
      color: 'var(--color-text-muted)',
      display: 'block',
      marginBottom: '2px',
    },
    '& p': {
      fontSize: '0.85rem',
      fontWeight: '700',
      color: '#fff',
    }
  },
};
