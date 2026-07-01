import React, { useState, useEffect } from 'react';
import { Compass, Ship, Weight, Gauge, Check, CreditCard, ChevronRight, HelpCircle } from 'lucide-react';

export default function BookingPanel({ user, onOpenAuth, activeTab, setTargetDestination, targetDestination }) {
  const [flights, setFlights] = useState([]);
  const [selectedFlight, setSelectedFlight] = useState(null);
  const [cabinTier, setCabinTier] = useState('Standard'); // 'Standard' | 'Deluxe' | 'Celestial'
  const [gravityPref, setGravityPref] = useState(0.0); // 0.0G - 1.0G
  const [payloadKg, setPayloadKg] = useState(15); // 5 - 100 kg
  const [loading, setLoading] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [savedBookingId, setSavedBookingId] = useState(null);

  // Fetch flights on mount
  useEffect(() => {
    fetch('http://localhost:5002/api/flights')
      .then((res) => res.json())
      .then((data) => {
        setFlights(data);
        if (data.length > 0) {
          // If there's a target destination set from Home, preselect it
          const matchingFlight = data.find(f => f.destination === targetDestination);
          setSelectedFlight(matchingFlight || data[0]);
        }
      })
      .catch((err) => console.error('Error fetching flights:', err));
  }, [targetDestination]);

  const getCabinMultiplier = () => {
    if (cabinTier === 'Deluxe') return 1.5;
    if (cabinTier === 'Celestial') return 2.5;
    return 1.0;
  };

  const calculatePrice = () => {
    if (!selectedFlight) return 0;
    const base = parseFloat(selectedFlight.base_price);
    const multiplier = getCabinMultiplier();
    
    // Gravity simulation hardware cost ($25,000 for each 0.1G adjustment)
    const gravityCost = gravityPref * 250000;
    
    // Payload surcharge: $2,500/kg over the base 5kg allotment
    const extraPayload = Math.max(0, payloadKg - 5);
    const payloadCost = extraPayload * 2500;
    
    return (base * multiplier) + gravityCost + payloadCost;
  };

  const handleBookingSubmit = async () => {
    if (!user) {
      onOpenAuth();
      return;
    }

    setLoading(true);
    const totalPrice = calculatePrice();
    
    const bookingPayload = {
      flightId: selectedFlight.id,
      cabinTier,
      gravityPref,
      payloadKg,
      totalPrice
    };

    if (user.id === 'guest') {
      // For Guest Mode, mock database save
      setTimeout(() => {
        const guestBookings = JSON.parse(localStorage.getItem('solari_guest_bookings') || '[]');
        const mockId = Math.floor(Math.random() * 10000);
        const mockBooking = {
          id: mockId,
          flight_id: selectedFlight.id,
          cabin_tier: cabinTier,
          gravity_pref: gravityPref,
          payload_kg: payloadKg,
          total_price: totalPrice,
          flight_name: selectedFlight.name,
          destination: selectedFlight.destination,
          departure_date: selectedFlight.departure_date,
          launch_window: selectedFlight.launch_window,
          booking_date: new Date().toISOString(),
          status: 'scheduled'
        };
        guestBookings.push(mockBooking);
        localStorage.setItem('solari_guest_bookings', JSON.stringify(guestBookings));
        
        setSavedBookingId(mockId);
        setBookingSuccess(true);
        setLoading(false);
      }, 1000);
      return;
    }

    try {
      const response = await fetch('http://localhost:5002/api/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('solari_token')}`
        },
        body: JSON.stringify(bookingPayload)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to submit booking');
      }

      setSavedBookingId(data.id);
      setBookingSuccess(true);
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setBookingSuccess(false);
    setSavedBookingId(null);
    setCabinTier('Standard');
    setGravityPref(0.0);
    setPayloadKg(15);
  };

  if (bookingSuccess) {
    return (
      <div style={styles.successContainer} className="glass-panel pulse-border">
        <div style={styles.successIconContainer}>
          <Check size={48} color="var(--color-success)" />
        </div>
        <h2 style={styles.successTitle}>RESERVATION SECURED</h2>
        <p style={styles.successText}>
          Your orbital flight ticket has been locked into the Solari Flight Core under Manifest ID #{savedBookingId}. 
          Prepare for launch sequencing checkups in the Crew Hub.
        </p>
        <div style={styles.ticketCard} className="glass-card">
          <div style={styles.ticketHeader}>
            <span style={styles.ticketLogo}>SOLARI GALACTIC MANIFEST</span>
            <span style={styles.ticketStatus}>STATUS: CONFIRMED</span>
          </div>
          <div style={styles.ticketBody}>
            <div style={styles.ticketField}>
              <span>COMMANDER</span>
              <p>{user?.username}</p>
            </div>
            <div style={styles.ticketField}>
              <span>ROUTE / DESTINATION</span>
              <p>{selectedFlight?.name} ({selectedFlight?.destination})</p>
            </div>
            <div style={styles.ticketField}>
              <span>CABIN CLASS</span>
              <p>{cabinTier.toUpperCase()} CLASS</p>
            </div>
            <div style={styles.ticketField}>
              <span>DEPARTURE WINDOW</span>
              <p>{selectedFlight?.launch_window}</p>
            </div>
          </div>
        </div>
        <div style={styles.successActions}>
          <button onClick={resetForm} className="btn-secondary">
            BOOK ANOTHER ROUTE
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {/* Route Select Column */}
      <div style={styles.leftColumn}>
        <h2 style={styles.sectionTitle}>SELECT ORBITAL ROUTE</h2>
        <p style={styles.sectionDesc}>Choose from our vetted sub-orbital, lunar, and deep-space corridors.</p>
        
        <div style={styles.flightList}>
          {flights.map((flight) => {
            const isSelected = selectedFlight?.id === flight.id;
            return (
              <div 
                key={flight.id}
                onClick={() => setSelectedFlight(flight)}
                className="glass-card"
                style={{
                  ...styles.flightCard,
                  ...(isSelected ? styles.flightCardActive : {})
                }}
              >
                <div style={styles.flightCardHeader}>
                  <h3 style={styles.flightName}>{flight.name}</h3>
                  <span style={styles.badge}>{flight.destination}</span>
                </div>
                <p style={styles.flightMeta}>Window: {flight.launch_window} | Transit: {flight.duration_days} Days</p>
                <div style={styles.flightPriceRow}>
                  <span style={styles.priceLabel}>Base Flight fare</span>
                  <span style={styles.priceVal}>${parseFloat(flight.base_price).toLocaleString()}</span>
                </div>
                {isSelected && <div style={styles.activeGlow} />}
              </div>
            );
          })}
        </div>
      </div>

      {/* Configuration Column */}
      <div style={styles.rightColumn}>
        {selectedFlight && (
          <div className="glass-panel" style={styles.configPanel}>
            <h2 style={styles.configTitle}>CONFIGURE FLIGHT TIER & PAYLOAD</h2>
            
            {/* Cabin Tier */}
            <div style={styles.controlGroup}>
              <label style={styles.label}>CABIN TIER SELECTOR</label>
              <div style={styles.tierSelector}>
                {[
                  { name: 'Standard', desc: 'Base Pod', mult: '1.0x' },
                  { name: 'Deluxe', desc: 'Vista Viewport', mult: '1.5x' },
                  { name: 'Celestial', desc: 'Dome Suite', mult: '2.5x' }
                ].map((tier) => (
                  <div
                    key={tier.name}
                    onClick={() => setCabinTier(tier.name)}
                    style={{
                      ...styles.tierCard,
                      ...(cabinTier === tier.name ? styles.tierCardActive : {})
                    }}
                  >
                    <h4>{tier.name}</h4>
                    <span>{tier.desc}</span>
                    <p style={styles.tierMult}>{tier.mult} Base</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Gravity Preference Slider */}
            <div style={styles.controlGroup}>
              <div style={styles.sliderHeader}>
                <label style={styles.label}>ARTIFICIAL GRAVITY REGULATION</label>
                <span style={styles.sliderValue}>{gravityPref.toFixed(2)}G</span>
              </div>
              <input
                type="range"
                min="0.0"
                max="1.0"
                step="0.05"
                value={gravityPref}
                onChange={(e) => setGravityPref(parseFloat(e.target.value))}
                style={styles.slider}
              />
              <div style={styles.sliderLabels}>
                <span>0.00G (Zero-G)</span>
                <span>0.16G (Lunar)</span>
                <span>0.38G (Martian)</span>
                <span>1.00G (Earth)</span>
              </div>
              <p style={styles.infoNote}>
                *Values above 0.0G spin-up electromagnetic dampeners. (Surcharge applies for magnetic field generator cores)
              </p>
            </div>

            {/* Cargo Payload Slider */}
            <div style={styles.controlGroup}>
              <div style={styles.sliderHeader}>
                <label style={styles.label}>CARGO PAYLOAD ALLOTMENT</label>
                <span style={styles.sliderValue}>{payloadKg} kg</span>
              </div>
              <input
                type="range"
                min="5"
                max="100"
                step="1"
                value={payloadKg}
                onChange={(e) => setPayloadKg(parseInt(e.target.value))}
                style={styles.slider}
              />
              <div style={styles.sliderLabels}>
                <span>5 kg (Base)</span>
                <span>50 kg</span>
                <span>100 kg (Max Limit)</span>
              </div>
              <p style={styles.infoNote}>
                *5 kg is included with base fare. Additional weight incurs chemical fuel adjustments ($2,500/kg).
              </p>
            </div>

            {/* Price Calculations */}
            <div style={styles.receipt}>
              <h4 style={styles.receiptTitle}>GALACTIC FARE CALCULATOR</h4>
              <div style={styles.receiptRow}>
                <span>Route Base Flight Fare:</span>
                <span>${parseFloat(selectedFlight.base_price).toLocaleString()}</span>
              </div>
              <div style={styles.receiptRow}>
                <span>Cabin Tier Class Premium ({cabinTier}):</span>
                <span>${(parseFloat(selectedFlight.base_price) * (getCabinMultiplier() - 1)).toLocaleString()}</span>
              </div>
              <div style={styles.receiptRow}>
                <span>Gravity Simulation Core Cost ({gravityPref}G):</span>
                <span>${(gravityPref * 250000).toLocaleString()}</span>
              </div>
              <div style={styles.receiptRow}>
                <span>Cargo Fuel Surcharge ({payloadKg - 5} kg extra):</span>
                <span>${(Math.max(0, payloadKg - 5) * 2500).toLocaleString()}</span>
              </div>
              <div style={styles.divider} />
              <div style={styles.totalRow}>
                <span>ESTIMATED PASSENGER FARE:</span>
                <span style={styles.totalVal}>${calculatePrice().toLocaleString()}</span>
              </div>
            </div>

            {/* Checkout CTA */}
            <button onClick={handleBookingSubmit} className="btn-primary" disabled={loading} style={styles.bookBtn}>
              <CreditCard size={18} style={{ marginRight: 8 }} />
              {loading ? 'CALCULATING ORBITAL LOAD...' : user ? 'EXECUTE BOOKING RESERVATION' : 'AUTHORIZE COMMANDER IDENTITY'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    gap: '30px',
    maxWidth: '1200px',
    margin: '0 auto',
    alignItems: 'flex-start',
  },
  leftColumn: {
    flex: '1.2',
    display: 'flex',
    flexDirection: 'column',
    gap: '15px',
  },
  rightColumn: {
    flex: '1.5',
  },
  sectionTitle: {
    fontSize: '1.8rem',
    fontWeight: '700',
    color: '#fff',
  },
  sectionDesc: {
    fontSize: '0.95rem',
    color: 'var(--color-text-muted)',
    marginBottom: '10px',
  },
  flightList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '15px',
  },
  flightCard: {
    padding: '20px',
    borderRadius: '12px',
    cursor: 'pointer',
    position: 'relative',
    overflow: 'hidden',
  },
  flightCardActive: {
    borderColor: 'var(--color-primary)',
    background: 'rgba(0, 242, 254, 0.08)',
  },
  activeGlow: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    width: '3px',
    background: 'var(--color-primary)',
    boxShadow: '0 0 12px var(--color-primary)',
  },
  flightCardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '8px',
  },
  flightName: {
    fontSize: '1.1rem',
    fontWeight: '600',
    color: '#fff',
  },
  badge: {
    fontSize: '0.7rem',
    padding: '4px 8px',
    background: 'rgba(0, 242, 254, 0.1)',
    border: '1px solid rgba(0, 242, 254, 0.2)',
    borderRadius: '6px',
    color: 'var(--color-primary)',
    fontWeight: '600',
  },
  flightMeta: {
    fontSize: '0.85rem',
    color: 'var(--color-text-muted)',
    marginBottom: '15px',
  },
  flightPriceRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.9rem',
    borderTop: '1px solid rgba(255, 255, 255, 0.05)',
    paddingTop: '10px',
  },
  priceLabel: {
    color: 'var(--color-text-muted)',
  },
  priceVal: {
    fontWeight: '700',
    color: 'var(--color-primary)',
  },
  configPanel: {
    padding: '30px',
    borderRadius: '16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
  },
  configTitle: {
    fontSize: '1.3rem',
    fontWeight: '700',
    color: '#fff',
    borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
    paddingBottom: '10px',
  },
  controlGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  label: {
    fontSize: '0.7rem',
    fontWeight: '700',
    color: 'var(--color-text-muted)',
    letterSpacing: '1px',
  },
  tierSelector: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '10px',
  },
  tierCard: {
    background: 'rgba(255, 255, 255, 0.02)',
    border: '1px solid rgba(255, 255, 255, 0.05)',
    borderRadius: '8px',
    padding: '12px 10px',
    textAlign: 'center',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  tierCardActive: {
    borderColor: 'var(--color-primary)',
    background: 'rgba(0, 242, 254, 0.05)',
    boxShadow: '0 0 10px rgba(0, 242, 254, 0.1)',
  },
  tierMult: {
    fontSize: '0.75rem',
    color: 'var(--color-primary)',
    fontWeight: '700',
    marginTop: '6px',
  },
  sliderHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sliderValue: {
    fontWeight: '700',
    color: 'var(--color-primary)',
    fontSize: '0.9rem',
  },
  slider: {
    width: '100%',
    accentColor: 'var(--color-primary)',
    background: 'rgba(255, 255, 255, 0.1)',
    height: '6px',
    borderRadius: '3px',
    outline: 'none',
  },
  sliderLabels: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.7rem',
    color: 'var(--color-text-muted)',
  },
  infoNote: {
    fontSize: '0.65rem',
    color: 'var(--color-text-muted)',
    fontStyle: 'italic',
  },
  receipt: {
    background: 'rgba(0, 0, 0, 0.2)',
    border: '1px solid rgba(255, 255, 255, 0.03)',
    borderRadius: '10px',
    padding: '20px',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  receiptTitle: {
    fontSize: '0.8rem',
    fontWeight: '700',
    letterSpacing: '1px',
    color: 'var(--color-text-muted)',
    marginBottom: '5px',
  },
  receiptRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.85rem',
    color: 'var(--color-text-muted)',
  },
  divider: {
    height: '1px',
    background: 'rgba(255, 255, 255, 0.05)',
    margin: '10px 0',
  },
  totalRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalVal: {
    fontSize: '1.4rem',
    fontWeight: '800',
    color: 'var(--color-primary)',
    textShadow: '0 0 10px var(--color-primary-glow)',
  },
  bookBtn: {
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  successContainer: {
    maxWidth: '600px',
    margin: '40px auto',
    padding: '40px',
    textAlign: 'center',
    borderRadius: '16px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '20px',
  },
  successIconContainer: {
    width: '80px',
    height: '80px',
    borderRadius: '50%',
    background: 'rgba(16, 172, 132, 0.1)',
    border: '1px solid rgba(16, 172, 132, 0.3)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 0 20px rgba(16, 172, 132, 0.2)',
  },
  successTitle: {
    fontSize: '1.8rem',
    fontWeight: '800',
    color: '#fff',
    letterSpacing: '1px',
  },
  successText: {
    fontSize: '0.95rem',
    color: 'var(--color-text-muted)',
    lineHeight: '1.6',
    maxWidth: '460px',
  },
  ticketCard: {
    width: '100%',
    padding: '24px',
    borderRadius: '12px',
    textAlign: 'left',
    marginTop: '10px',
    border: '1px dashed rgba(0, 242, 254, 0.3)',
  },
  ticketHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
    paddingBottom: '12px',
    marginBottom: '15px',
    fontSize: '0.7rem',
    fontWeight: '700',
    letterSpacing: '1px',
  },
  ticketLogo: {
    color: 'var(--color-primary)',
  },
  ticketStatus: {
    color: 'var(--color-success)',
  },
  ticketBody: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '16px',
  },
  ticketField: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    '& span': {
      fontSize: '0.6rem',
      color: 'var(--color-text-muted)',
      letterSpacing: '0.5px',
    },
    '& p': {
      fontSize: '0.85rem',
      fontWeight: '600',
      color: '#fff',
    }
  },
  successActions: {
    display: 'flex',
    gap: '15px',
    marginTop: '10px',
  }
};
