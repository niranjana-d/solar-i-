# 🌌 Solari: Space Tourism & Habitat Registry

A futuristic, premium, full-stack web application designed for booking interstellar travel and custom-configuring orbital habitats across the Solar System (LEO, Moon, Mars). Built with a state-of-the-art glassmorphic user interface, micro-animations, and a robust Node.js/PostgreSQL backend.

---

## 🚀 Project Overview

**Solari** is a space commerce portal enabling travelers to:
1. **Explore Destinations:** View space telemetry, weather windows, and launch calendars for Low Earth Orbit (LEO), the Moon, and Mars.
2. **Book Spaceflights:** Customize flights with cabin tiers, simulated gravity modules, and payload configurations using an advanced real-time pricing engine.
3. **Configure Custom Habitats:** Design orbital stations or planetary outposts using an interactive 8x8 canvas grid builder, calculating power balance, crew capacity, oxygen generation, and deployment cost.
4. **Dashboard Control Center:** Manage all past bookings and habitat configurations from a central user command interface.

---

## 🎨 Visual Identity & Styling

The frontend utilizes a custom glassmorphism design language tailored for modern space-tech aesthetics:
*   **Fonts:** `Space Grotesk` (for futuristic headers) and `Inter` (for readable, crisp telemetry details).
*   **Palette:**
    *   🌌 **Deep Space Black:** `#030408`
    *   💎 **Stellar Cyan:** `#00f2fe` (Primary glow and telemetry details)
    *   🔮 **Aurora Violet:** `#8e2de2` (Secondary visual fields)
    *   ☀️ **Solar Amber:** `#ff9f43` (Alert highlights and indicators)
    *   🔋 **Plasma Green:** `#00ffaa` (Status online and generation metrics)
    *   ☄️ **Solar Flare Red:** `#ff4757` (System warnings)
*   **Effects:** Real-time backdrop blurring, pulsing CSS glow filters, smooth transition animations, and interactive module placement indicators.

---

## 🛠️ Tech Stack

### Frontend
*   **Framework:** React 19 (Functional components, hooks)
*   **Bundler:** Vite
*   **Icons:** Lucide React
*   **Styles:** Vanilla CSS with custom properties, CSS Grid/Flexbox, glassmorphic panels
*   **Linter:** Oxlint (super-fast linting)

### Backend
*   **Runtime:** Node.js
*   **Framework:** Express
*   **Database:** PostgreSQL (using `pg` Connection Pool)
*   **Security:** JSONWebToken (JWT) authentication & Bcrypt.js password hashing
*   **Middleware:** CORS, Express JSON parser, Auth route protection middleware

---

## 🗄️ Database Schema

The database consists of 4 relational tables (managed in [schema.sql](file:///c:/Users/yuvay/Desktop/project%20website/backend/db/schema.sql)):

```mermaid
erDiagram
    USERS {
        int id PK
        varchar username
        varchar email
        varchar password_hash
        timestamp created_at
    }
    FLIGHTS {
        int id PK
        varchar name
        varchar destination
        int duration_days
        numeric base_price
        varchar launch_window
        date departure_date
        varchar status
    }
    BOOKINGS {
        int id PK
        int user_id FK
        int flight_id FK
        varchar cabin_tier
        numeric gravity_pref
        int payload_kg
        numeric total_price
        timestamp booking_date
        varchar status
    }
    HABITATS {
        int id PK
        int user_id FK
        varchar name
        varchar destination
        jsonb modules
        numeric total_power_draw
        int crew_capacity
        numeric total_cost
        timestamp created_at
    }

    USERS ||--o{ BOOKINGS : places
    USERS ||--o{ HABITATS : configures
    FLIGHTS ||--o{ BOOKINGS : matches
```

1.  **`users`:** Holds credentials and basic registration metadata.
2.  **`flights`:** Stores predefined orbital routes, durations, base pricing, and schedule windows.
3.  **`bookings`:** Stores individual spaceflight tickets with customized parameters (cabin tier, gravity preferences, payload, and computed final cost).
4.  **`habitats`:** Stores space bases/stations including custom grid layout structures (`JSONB` object representing the module placement map) and calculated station specs.

---

## ⚙️ Mathematical Engine Rules

### 1. Spaceflight Pricing Engine
The final cost of a ticket dynamically responds to the user's parameters:
$$\text{Total Price} = (\text{Base Price} \times \text{Cabin Multiplier}) + \text{Gravity Adjust Surcharge} + \text{Payload Surcharge}$$

*   **Cabin Tier Multipliers:**
    *   `Standard`: $1.0\times$
    *   `Deluxe`: $1.5\times$
    *   `Celestial` (Luxury suite): $2.5\times$
*   **Gravity Simulation Surcharge:**
    *   Users can select simulated artificial gravity from $0.00G$ to $1.00G$.
    *   Surcharge of **\$250,000** for each $1.0G$ configured (pro-rated linearly, i.e., \$25,000 per $0.1G$ adjustment).
*   **Payload Surcharge:**
    *   Base ticket covers up to **5 kg** of personal cargo.
    *   Each extra kg is surcharged at **\$2,500/kg** up to a maximum of 100 kg.

### 2. Habitat Configuration Mechanics
The grid is an 8x8 canvas. Users choose modules to place. Each module has different statistics:

| Module | Purpose | Cost | Power (MW) | Crew | Oxygen (L/day) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Habitation Pod** | Crew quarters | \$50,000,000 | -10 | +4 | -10 |
| **Research Lab** | Science and payloads | \$75,000,000 | -25 | 0 | -5 |
| **Solar Array** | Primary clean power | \$20,000,000 | +50 | 0 | 0 |
| **Hydroponics Dome** | Life support and food | \$40,000,000 | -15 | +2 | +25 |
| **Fusion Reactor** | High-density core power | \$120,000,000 | +250 | 0 | 0 |

*   **Destination Location Multipliers:**
    *   `LEO` (Low Earth Orbit): $1.0\times$ cost multiplier (easy logisitics).
    *   `Moon`: $1.5\times$ cost multiplier.
    *   `Mars`: $2.5\times$ cost multiplier (long-range cargo/construction overhead).

---

## 📂 Project Directory Structure

```text
├── .gitignore                    # Monorepo-wide gitignore configurations
├── backend/
│   ├── config/
│   │   └── db.js                 # PostgreSQL Pool connection configuration
│   ├── db/
│   │   └── schema.sql            # Database tables schema definition
│   ├── middleware/
│   │   └── auth.js               # JWT verification middleware
│   ├── routes/
│   │   ├── auth.js               # User Login/Registration routes
│   │   ├── bookings.js           # Reservation API
│   │   ├── flights.js            # Spaceflight list query API
│   │   └── habitats.js           # Custom base configurator API
│   ├── scripts/
│   │   └── seed.js               # Database checking, creation, and data seeding
│   ├── .env                      # Environment configurations (Port, DB credentials)
│   ├── package.json              # Backend script commands & dependencies
│   └── server.js                 # Node/Express API Gateway Server
│
├── frontend/
│   ├── public/                   # Static icons & telemetry resources
│   ├── src/
│   │   ├── assets/               # Local images & structural assets
│   │   ├── components/
│   │   │   ├── AuthModal.jsx     # Auth login/signup modal overlay
│   │   │   ├── Dock.jsx          # Futuristic bottom navigation hub
│   │   │   ├── FlightHUD.jsx     # Flight launch telemetry dashboard
│   │   │   └── HabitatCanvas.jsx # HTML canvas/grid layout interactive renderer
│   │   ├── views/
│   │   │   ├── Home.jsx          # Destination portal and statistics landing page
│   │   │   ├── BookingPanel.jsx  # Spaceflight checkout view
│   │   │   ├── Configurator.jsx  # Modular habitat editor panel
│   │   │   └── Dashboard.jsx     # Commander dashboard control panel
│   │   ├── App.jsx               # Navigation control and global context state
│   │   ├── index.css             # Root typography, animations, variables, styles
│   │   └── main.jsx              # React DOM mounting
│   ├── index.html                # Entry HTML skeleton
│   ├── package.json              # Frontend packages configuration
│   └── vite.config.js            # Vite build rules
```

---

## 🔧 Getting Started

### Prerequisites
*   [Node.js](https://nodejs.org/) (v18 or higher recommended)
*   [PostgreSQL](https://www.postgresql.org/) database server running locally

---

### Setup Phase 1: Database & Backend Server

1. Navigate to the `backend` directory:
   ```bash
   cd backend
   ```
2. Install npm dependencies:
   ```bash
   npm install
   ```
3. Configure your local environment variables. Open the `.env` file and set your Postgres credentials:
   ```env
   PORT=5002
   DB_HOST=localhost
   DB_PORT=5432
   DB_USER=your_postgres_user
   DB_PASSWORD=your_postgres_password
   DB_DATABASE=solari
   JWT_SECRET=solari_stellar_secret_key_2026
   ```

   > [!IMPORTANT]
   > The `.env` file contains sensitive database credentials and JWT security secrets. It is configured in the root `.gitignore` to prevent leaks. Never commit your `.env` file to remote repositories.

4. Run the seed script. This connects to Postgres, creates the database `solari` if it does not exist, deploys the table schemas, and populates the default spaceflights database:
   ```bash
   npm run seed
   ```
5. Start the backend Server:
   ```bash
   npm run start
   ```
   *The backend should console log: `Solari Galactic Server is running on orbit port: 5002`.*

---

### Setup Phase 2: Frontend Client

1. Navigate to the `frontend` directory:
   ```bash
   cd ../frontend
   ```
2. Install npm dependencies:
   ```bash
   npm install
   ```
3. Boot the local development server:
   ```bash
   npm run dev
   ```
4. Open the displayed URL in your browser (typically `http://localhost:5173`).

---

## 📡 API Spec Summary

### Authentication (`/api/auth`)
*   `POST /api/auth/register` - Create a new user profile.
*   `POST /api/auth/login` - Authenticate credentials and receive a JWT.

### Spaceflights (`/api/flights`)
*   `GET /api/flights` - Retrieve all available flight windows and destination base prices.

### Bookings (`/api/bookings`) *(Requires JWT)*
*   `GET /api/bookings` - Retrieve current user's booked spaceflights.
*   `POST /api/bookings` - Log a new flight reservation.

### Habitats (`/api/habitats`) *(Requires JWT)*
*   `GET /api/habitats` - Retrieve current user's custom configured stations.
*   `POST /api/habitats` - Register a custom habitat grid configuration.

---

## 🧠 Guest Mode (Local Storage Sandbox)
For quick demonstration without a database backend, Solari includes a sandbox mode:
*   Sign in as a "Guest" via the login panel.
*   Flights can still be simulated and habitats configured.
*   Saves reservation records and canvas patterns to browser `localStorage` dynamically, making the app fully interactive immediately.
