import { useState } from "react";

import Properties from "./pages/Properties";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import About from "./pages/About";
import Tenants from "./pages/Tenants";
import Leases from "./pages/Leases";
import Payments from "./pages/Payments";
import Maintenance from "./pages/Maintenance";

import AppLayout from "./components/AppLayout";

function App() {
  const [loggedIn, setLoggedIn] = useState(
    Boolean(localStorage.getItem("access_token"))
  );

  const [activePage, setActivePage] = useState("dashboard");

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    setLoggedIn(false);
  };

  if (!loggedIn) {
    return (
      <Login
        onLogin={() => setLoggedIn(true)}
      />
    );
  }

  return (
    <AppLayout
      activePage={activePage}
      onNavigate={setActivePage}
      onLogout={handleLogout}
    >
      {activePage === "dashboard" && (
        <Dashboard />
      )}

      {activePage === "properties" && (
        <Properties />
      )}

      {activePage === "about" && (
        <About />
      )}

      {activePage === "tenants" && (
        <Tenants />
      )}
      {activePage === "leases" && (
        <Leases />
      )}
      {activePage === "payments" && (
        <Payments />
      )}
      {activePage === "maintenance" && (
        <Maintenance />
      )}

      {activePage !== "dashboard" &&
        activePage !== "properties" &&
        activePage !== "leases" && 
        activePage !== "tenants" &&
        activePage !== "payments" &&
        activePage !== "maintenance" &&
        activePage !== "about" && (
          <div className="coming-soon">
            <p className="eyebrow">RENTFLOW</p>

            <h1>
              {activePage.charAt(0).toUpperCase() +
                activePage.slice(1)}
            </h1>

            <p>
              This section is coming next.
            </p>
          </div>
        )}
    </AppLayout>
  );
}

export default App;