# 🌌 Solari: Frontend Client

This is the React-based client interface for the **Solari Space Tourism & Habitat Registry** platform.

For full project specs, including database schemas, backend APIs, mathematical pricing engines, and backend setup instructions, please refer to the main repository [README.md (Root)](file:///c:/Users/yuvay/Desktop/project%20website/README.md).

---

## 🎨 Visual System & UI Features
*   **Aesthetic:** Glassmorphic modern panels, glow overlays, CSS gradients, dynamic micro-animations, custom scrollbars, and telemetry displays.
*   **Interactive Components:**
    *   `Dock.jsx`: Sidebar navigational control.
    *   `HabitatCanvas.jsx`: 8x8 canvas grid renderer mapping modular components.
    *   `FlightHUD.jsx`: Real-time launch metrics visualizer.
*   **Interactive Views:**
    *   `Home.jsx`: Landing portal showing active flight stats.
    *   `BookingPanel.jsx`: Dynamic checkout page detailing ticket configuration.
    *   `Configurator.jsx`: Structural modular canvas builder.
    *   `Dashboard.jsx`: Commander control room showing all tickets and bases.

---

## 🔧 Getting Started

### Prerequisites
*   Node.js (v18+) installed on your local machine.

### Installation & Launch

1.  From this directory (`frontend`), install the node packages:
    ```bash
    npm install
    ```
2.  Start the Vite local development server:
    ```bash
    npm run dev
    ```
3.  Open the local server URL in your browser (defaulting to `http://localhost:5173`).
4.  Configure the backend server to run on `http://localhost:5002` to enable user logins, database-backed flight lists, dynamic ticketing, and configuration persistence.

---

## 🧪 Linting & Quality Assurance
The project uses **Oxlint** for ultra-fast performance checks:
*   Run linters:
    ```bash
    npm run lint
    ```
*   Config file: [.oxlintrc.json](file:///c:/Users/yuvay/Desktop/project%20website/frontend/.oxlintrc.json)
