import React, { useState, useEffect } from 'react';
import { Home, Sun, Compass, Activity, Database, Trash2, ShieldAlert, Cpu, CheckCircle } from 'lucide-react';
import HabitatCanvas from '../components/HabitatCanvas';

const MODULES_SPECS = {
  hab: { name: 'Habitation Pod', cost: 50000000, power: -10, crew: 4, oxygen: -10 },
  lab: { name: 'Research Lab', cost: 75000000, power: -25, crew: 0, oxygen: -5 },
  solar: { name: 'Solar Array', cost: 20000000, power: 50, crew: 0, oxygen: 0 },
  hydro: { name: 'Hydroponics Dome', cost: 40000000, power: -15, crew: 2, oxygen: 25 },
  reactor: { name: 'Fusion Reactor', cost: 120000000, power: 250, crew: 0, oxygen: 0 }
};

const DEST_MULTIPLIERS = {
  LEO: 1.0,
  Moon: 1.5,
  Mars: 2.5
};

export default function Configurator({ user, onOpenAuth }) {
  const [grid, setGrid] = useState(Array(8).fill(null).map(() => Array(8).fill(null)));
  const [selectedTool, setSelectedTool] = useState('hab'); // 'hab' | 'lab' | 'solar' | 'hydro' | 'reactor' | 'eraser'
  const [destination, setDestination] = useState('Moon'); // 'LEO' | 'Moon' | 'Mars'
  const [habitatName, setHabitatName] = useState('Aether Alpha Base');
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Calculations
  const [stats, setStats] = useState({
    cost: 0,
    power: 0,
    crew: 0,
    oxygen: 0,
    moduleCount: 0
  });

  useEffect(() => {
    let cost = 0;
    let power = 0;
    let crew = 0;
    let oxygen = 0;
    let moduleCount = 0;

    grid.forEach((row) => {
      row.forEach((cell) => {
        if (cell && MODULES_SPECS[cell]) {
          const spec = MODULES_SPECS[cell];
          cost += spec.cost;
          power += spec.power;
          crew += spec.crew;
          oxygen += spec.oxygen;
          moduleCount++;
        }
      });
    });

    // Apply destination multiplier
    const multiplier = DEST_MULTIPLIERS[destination];
    const finalCost = cost * multiplier;

    setStats({
      cost: finalCost,
      power,
      crew,
      oxygen,
      moduleCount
    });
  }, [grid, destination]);

  const handleCellClick = (r, c) => {
    const newGrid = grid.map((row) => [...row]);
    if (selectedTool === 'eraser') {
      newGrid[r][c] = null;
    } else {
      newGrid[r][c] = selectedTool;
    }
    setGrid(newGrid);
  };

  const handleSaveHabitat = async () => {
    if (!user) {
      onOpenAuth();
      return;
    }

    if (stats.moduleCount === 0) {
      alert('Please place at least one module on the canvas grid.');
      return;
    }

    setSaving(true);
    setSaveSuccess(false);

    const habitatPayload = {
      name: habitatName,
      destination,
      modules: grid,
      totalPowerDraw: stats.power,
      crewCapacity: stats.crew,
      totalCost: stats.cost
    };

    if (user.id === 'guest') {
      // Mock save for Guest Mode
      setTimeout(() => {
        const guestHabitats = JSON.parse(localStorage.getItem('solari_guest_habitats') || '[]');
        guestHabitats.push({
          id: Math.floor(Math.random() * 10000),
          name: habitatName,
          destination: destination,
          modules: grid,
          total_power_draw: stats.power,
          crew_capacity: stats.crew,
          total_cost: stats.cost,
          created_at: new Date().toISOString()
        });
        localStorage.setItem('solari_guest_habitats', JSON.stringify(guestHabitats));
        
        setSaving(false);
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      }, 1000);
      return;
    }

    try {
      const response = await fetch('http://localhost:5002/api/habitats', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('solari_token')}`
        },
        body: JSON.stringify(habitatPayload)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to register habitat configuration');
      }

      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  const clearCanvas = () => {
    if (window.confirm('Clear full canvas structural nodes?')) {
      setGrid(Array(8).fill(null).map(() => Array(8).fill(null)));
    }
  };

  return (
    <div style={styles.container}>
      {/* Canvas workspace on the left */}
      <div style={styles.canvasCol}>
        <div style={styles.header}>
          <h2 style={styles.title}>MODULAR HABITAT BUILDER</h2>
          <p style={styles.desc}>Design custom surface domes or space stations. Align modules to manage resources.</p>
        </div>
        
        <HabitatCanvas 
          grid={grid} 
          onCellClick={handleCellClick} 
          selectedModuleType={selectedTool} 
        />

        {/* HUD Warnings */}
        <div style={styles.warningsRow}>
          {stats.power < 0 && (
            <div style={{ ...styles.alertBox, borderColor: 'var(--color-danger)', color: 'var(--color-danger)' }}>
              <ShieldAlert size={18} />
              <span>POWER CORRIDOR DEFICIT: Grid overload risk. Place more Solar Arrays/Reactors.</span>
            </div>
          )}
          {stats.oxygen < 0 && (
            <div style={{ ...styles.alertBox, borderColor: 'var(--color-accent)', color: 'var(--color-accent)' }}>
              <ShieldAlert size={18} />
              <span>OXYGEN DRAIN: Life support at risk. Add Hydroponics Domes.</span>
            </div>
          )}
        </div>
      </div>

      {/* Toolbox and telemetry counters on the right */}
      <div style={styles.toolCol}>
        {/* Habitat Settings */}
        <div className="glass-panel" style={styles.settingsPanel}>
          <h3 style={styles.panelTitle}>REGISTRY IDENTITY</h3>
          <div style={styles.inputGroup}>
            <label style={styles.label}>BASE SYSTEM NAME</label>
            <input 
              type="text" 
              className="glass-input" 
              value={habitatName} 
              onChange={(e) => setHabitatName(e.target.value)}
              placeholder="e.g. Artemis Alpha Hub"
            />
          </div>
          <div style={styles.inputGroup}>
            <label style={styles.label}>DESTINATION ANCHOR</label>
            <div style={styles.destSelect}>
              {['LEO', 'Moon', 'Mars'].map((dest) => (
                <button
                  key={dest}
                  onClick={() => setDestination(dest)}
                  style={{
                    ...styles.destBtn,
                    ...(destination === dest ? styles.destBtnActive : {})
                  }}
                >
                  {dest} ({DEST_MULTIPLIERS[dest]}x)
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Toolbox */}
        <div className="glass-panel" style={styles.toolsPanel}>
          <h3 style={styles.panelTitle}>STRUCTURAL COMPONENT DOCK</h3>
          <div style={styles.toolsGrid}>
            {[
              { id: 'hab', name: 'Habitation Pod', cost: '$50M', icon: Home, color: 'var(--color-primary)' },
              { id: 'lab', name: 'Research Lab', cost: '$75M', icon: Activity, color: 'var(--color-secondary)' },
              { id: 'solar', name: 'Solar Array', cost: '$20M', icon: Sun, color: 'var(--color-accent)' },
              { id: 'hydro', name: 'Hydroponics Dome', cost: '$40M', icon: Compass, color: 'var(--color-success)' },
              { id: 'reactor', name: 'Fusion Reactor', cost: '$120M', icon: Database, color: '#9b59b6' }
            ].map((tool) => {
              const ToolIcon = tool.icon;
              return (
                <button
                  key={tool.id}
                  onClick={() => setSelectedTool(tool.id)}
                  style={{
                    ...styles.toolBtn,
                    ...(selectedTool === tool.id ? styles.toolBtnActive : {}),
                    borderColor: selectedTool === tool.id ? tool.color : 'rgba(255, 255, 255, 0.05)'
                  }}
                >
                  <ToolIcon size={20} color={tool.color} />
                  <div style={styles.toolInfo}>
                    <p style={styles.toolName}>{tool.name}</p>
                    <p style={styles.toolCost}>Est: {tool.cost}</p>
                  </div>
                </button>
              );
            })}
            <button 
              onClick={() => setSelectedTool('eraser')} 
              style={{
                ...styles.toolBtn,
                ...(selectedTool === 'eraser' ? styles.toolBtnActive : {}),
                gridColumn: 'span 2',
                background: 'rgba(255, 71, 87, 0.05)',
                borderColor: selectedTool === 'eraser' ? 'var(--color-danger)' : 'rgba(255, 71, 87, 0.1)'
              }}
            >
              <Trash2 size={18} color="var(--color-danger)" />
              <div style={styles.toolInfo}>
                <p style={{ ...styles.toolName, color: 'var(--color-danger)' }}>Dismantle Tool</p>
                <p style={styles.toolCost}>Click modules to delete</p>
              </div>
            </button>
          </div>
        </div>

        {/* Live Diagnostics */}
        <div className="glass-panel" style={styles.diagPanel}>
          <h3 style={styles.panelTitle}>LIVE HUD METRICS</h3>
          <div style={styles.metricsGroup}>
            <div style={styles.diagRow}>
              <span>Construction Budget:</span>
              <span style={{ ...styles.diagVal, color: 'var(--color-primary)' }}>${stats.cost.toLocaleString()}</span>
            </div>
            <div style={styles.diagRow}>
              <span>Net Power Grid:</span>
              <span style={{ 
                ...styles.diagVal, 
                color: stats.power >= 0 ? 'var(--color-success)' : 'var(--color-danger)' 
              }}>
                {stats.power >= 0 ? '+' : ''}{stats.power} kW
              </span>
            </div>
            <div style={styles.diagRow}>
              <span>Oxygen Cycle:</span>
              <span style={{ 
                ...styles.diagVal, 
                color: stats.oxygen >= 0 ? 'var(--color-success)' : 'var(--color-accent)' 
              }}>
                {stats.oxygen >= 0 ? '+' : ''}{stats.oxygen} kg/h
              </span>
            </div>
            <div style={styles.diagRow}>
              <span>Crew Allocation:</span>
              <span style={styles.diagVal}>{stats.crew} Slots</span>
            </div>
            <div style={styles.diagRow}>
              <span>Installed Modules:</span>
              <span style={styles.diagVal}>{stats.moduleCount} Units</span>
            </div>
          </div>

          <div style={styles.diagActions}>
            <button onClick={clearCanvas} className="btn-secondary" style={{ flex: 1 }}>
              CLEAR GRID
            </button>
            <button onClick={handleSaveHabitat} className="btn-primary" disabled={saving || saveSuccess} style={{ flex: 1.5 }}>
              {saving ? 'REGISTRATION IN PROGRESS...' : saveSuccess ? (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px' }}>
                  <CheckCircle size={16} /> SECURED
                </div>
              ) : 'REGISTER CONFIGURATION'}
            </button>
          </div>
        </div>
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
  canvasCol: {
    flex: '1.6',
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  toolCol: {
    flex: '1',
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  header: {
    marginBottom: '10px',
  },
  title: {
    fontSize: '1.8rem',
    fontWeight: '700',
    color: '#fff',
  },
  desc: {
    fontSize: '0.95rem',
    color: 'var(--color-text-muted)',
  },
  warningsRow: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  alertBox: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '12px 16px',
    borderRadius: '8px',
    border: '1px solid',
    background: 'rgba(5, 6, 11, 0.8)',
    fontSize: '0.8rem',
    fontWeight: '600',
  },
  settingsPanel: {
    padding: '20px',
    borderRadius: '12px',
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
  },
  panelTitle: {
    fontSize: '0.8rem',
    fontWeight: '700',
    letterSpacing: '1px',
    color: 'var(--color-text-muted)',
    borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
    paddingBottom: '8px',
    marginBottom: '5px',
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  label: {
    fontSize: '0.65rem',
    fontWeight: '700',
    color: 'var(--color-text-muted)',
    letterSpacing: '0.5px',
  },
  destSelect: {
    display: 'flex',
    gap: '8px',
  },
  destBtn: {
    flex: 1,
    padding: '8px 10px',
    background: 'rgba(255, 255, 255, 0.02)',
    border: '1px solid rgba(255, 255, 255, 0.05)',
    borderRadius: '6px',
    color: 'var(--color-text-muted)',
    cursor: 'pointer',
    fontSize: '0.75rem',
    fontWeight: '600',
    transition: 'all 0.2s',
  },
  destBtnActive: {
    borderColor: 'var(--color-primary)',
    color: '#fff',
    background: 'rgba(0, 242, 254, 0.05)',
  },
  toolsPanel: {
    padding: '20px',
    borderRadius: '12px',
  },
  toolsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '10px',
    marginTop: '10px',
  },
  toolBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '10px 12px',
    background: 'rgba(255, 255, 255, 0.02)',
    border: '1px solid rgba(255, 255, 255, 0.05)',
    borderRadius: '8px',
    cursor: 'pointer',
    textAlign: 'left',
    transition: 'all 0.2s',
  },
  toolBtnActive: {
    background: 'rgba(255, 255, 255, 0.05)',
  },
  toolInfo: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
  },
  toolName: {
    fontSize: '0.75rem',
    fontWeight: '600',
    color: '#fff',
  },
  toolCost: {
    fontSize: '0.6rem',
    color: 'var(--color-text-muted)',
  },
  diagPanel: {
    padding: '20px',
    borderRadius: '12px',
  },
  metricsGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    margin: '10px 0 18px 0',
  },
  diagRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.85rem',
    color: 'var(--color-text-muted)',
  },
  diagVal: {
    fontWeight: '700',
    color: '#fff',
  },
  diagActions: {
    display: 'flex',
    gap: '10px',
  },
};
