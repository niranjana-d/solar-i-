import React from 'react';
import { Sun, Home, Compass, Activity, Database, AlertCircle } from 'lucide-react';

export default function HabitatCanvas({ grid, onCellClick, selectedModuleType }) {
  const getModuleIcon = (type) => {
    switch (type) {
      case 'hab': return <Home size={18} color="var(--color-primary)" />;
      case 'lab': return <Activity size={18} color="var(--color-secondary)" />;
      case 'solar': return <Sun size={18} color="var(--color-accent)" />;
      case 'hydro': return <Compass size={18} color="var(--color-success)" />;
      case 'reactor': return <Database size={18} color="#9b59b6" />;
      default: return null;
    }
  };

  const getModuleLabel = (type) => {
    switch (type) {
      case 'hab': return 'HAB';
      case 'lab': return 'LAB';
      case 'solar': return 'SOLAR';
      case 'hydro': return 'BIO';
      case 'reactor': return 'FUS';
      default: return '';
    }
  };

  const getCellColor = (type) => {
    switch (type) {
      case 'hab': return 'rgba(0, 242, 254, 0.15)';
      case 'lab': return 'rgba(142, 45, 226, 0.15)';
      case 'solar': return 'rgba(255, 159, 67, 0.15)';
      case 'hydro': return 'rgba(0, 255, 170, 0.15)';
      case 'reactor': return 'rgba(155, 89, 182, 0.15)';
      default: return 'transparent';
    }
  };

  return (
    <div style={styles.canvasWrapper} className="glass-panel">
      <div style={styles.gridHeader}>
        <div style={styles.gridStatus}>
          <span style={styles.pulsePoint} />
          <p style={styles.headerTitle}>SPATIAL STRUCTURAL CANVAS (8x8 GRID)</p>
        </div>
        <span style={styles.helpText}>Select a tool on the right and click cells to place modules. Click again to delete.</span>
      </div>
      <div style={styles.grid}>
        {grid.map((row, rIdx) => (
          <div key={rIdx} style={styles.row}>
            {row.map((cell, cIdx) => {
              const hasModule = cell !== null;
              return (
                <div
                  key={cIdx}
                  onClick={() => onCellClick(rIdx, cIdx)}
                  style={{
                    ...styles.cell,
                    backgroundColor: getCellColor(cell),
                    border: hasModule ? '1px solid var(--color-primary)' : '1px solid rgba(255, 255, 255, 0.05)',
                  }}
                  title={hasModule ? `${cell.toUpperCase()} Module at row ${rIdx + 1}, col ${cIdx + 1}` : 'Empty Cell'}
                >
                  {hasModule ? (
                    <div style={styles.moduleWrapper}>
                      {getModuleIcon(cell)}
                      <span style={styles.cellLabel}>{getModuleLabel(cell)}</span>
                    </div>
                  ) : (
                    <span style={styles.emptyIndicator}>+</span>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

const styles = {
  canvasWrapper: {
    padding: '24px',
    borderRadius: '16px',
    background: 'rgba(5, 6, 11, 0.8)',
    border: '1px solid rgba(0, 242, 254, 0.12)',
    boxShadow: '0 8px 32px rgba(0, 242, 254, 0.05)',
  },
  gridHeader: {
    marginBottom: '15px',
    borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
    paddingBottom: '10px',
  },
  gridStatus: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '4px',
  },
  pulsePoint: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    backgroundColor: 'var(--color-success)',
    boxShadow: '0 0 8px var(--color-success)',
    animation: 'pulse 1.5s infinite',
  },
  headerTitle: {
    fontSize: '0.85rem',
    fontWeight: '700',
    letterSpacing: '1px',
    color: '#fff',
  },
  helpText: {
    fontSize: '0.7rem',
    color: 'var(--color-text-muted)',
  },
  grid: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    background: 'rgba(0, 0, 0, 0.2)',
    padding: '10px',
    borderRadius: '12px',
    border: '1px solid rgba(255, 255, 255, 0.03)',
  },
  row: {
    display: 'flex',
    gap: '6px',
    justifyContent: 'center',
  },
  cell: {
    width: '60px',
    height: '60px',
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    transition: 'all 0.2s ease-in-out',
    position: 'relative',
    '&:hover': {
      borderColor: 'var(--color-primary-glow)',
      backgroundColor: 'rgba(255, 255, 255, 0.02)',
      transform: 'scale(1.05)',
    },
  },
  moduleWrapper: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '4px',
    animation: 'zoomIn 0.15s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
  },
  cellLabel: {
    fontSize: '0.55rem',
    fontWeight: '700',
    letterSpacing: '0.5px',
    color: 'var(--color-text-primary)',
  },
  emptyIndicator: {
    fontSize: '1rem',
    color: 'rgba(255, 255, 255, 0.1)',
    fontWeight: '300',
  },
};
