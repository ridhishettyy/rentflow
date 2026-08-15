import { useEffect, useState } from "react";
import {
  Building2,
  Users,
  CreditCard,
  Home,
  Wrench,
} from "lucide-react";

function Dashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const token = localStorage.getItem("access_token");

        const response = await fetch(
          "http://127.0.0.1:8000/api/dashboard/",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error("Unable to load dashboard data.");
        }

        const data = await response.json();

        setDashboard(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="dashboard-page">
        <p className="dashboard-subtitle">
          Loading dashboard...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-page">
        <div className="login-error">
          {error}
        </div>
      </div>
    );
  }

  const stats = [
    {
      label: "Properties",
      value: dashboard.properties.total,
      icon: Building2,
    },
    {
      label: "Occupied units",
      value: dashboard.units.occupied,
      icon: Home,
    },
    {
      label: "Tenants",
      value: dashboard.tenants.total,
      icon: Users,
    },
    {
      label: "Monthly rent",
      value: `₹${Number(
        dashboard.leases.monthly_rent
      ).toLocaleString("en-IN")}`,
      icon: CreditCard,
    },
  ];

  return (
    <div className="dashboard-page">

      <div className="dashboard-header">
        <p className="eyebrow">OVERVIEW</p>

        <h1>Dashboard</h1>

        <p className="dashboard-subtitle">
          Here's what's happening across your properties.
        </p>
      </div>

      <div className="stats-grid">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              className="stat-card"
              key={stat.label}
            >
              <div className="stat-top">
                <span>{stat.label}</span>

                <div className="stat-icon">
                  <Icon size={17} />
                </div>
              </div>

              <div className="stat-value">
                {stat.value}
              </div>
            </div>
          );
        })}
      </div>

      <div className="dashboard-grid">

        <div className="dashboard-panel">

          <div className="panel-header">
            <div>
              <p className="eyebrow">PAYMENTS</p>

              <h2>Rent overview</h2>
            </div>

            <CreditCard size={18} />
          </div>

          <div className="payment-row">

            <div>
              <strong>
                Rent collected
              </strong>

              <span>
                Current payment cycle
              </span>
            </div>

            <div className="payment-right">

              <strong>
                ₹{Number(
                  dashboard.payments.rent_collected
                ).toLocaleString("en-IN")}
              </strong>

              <span className="status paid">
                COLLECTED
              </span>

            </div>

          </div>

        </div>

        <div className="dashboard-panel">

          <div className="panel-header">
            <div>
              <p className="eyebrow">
                MAINTENANCE
              </p>

              <h2>
                Open requests
              </h2>
            </div>

            <Wrench size={18} />
          </div>

          <div className="maintenance-row">

            <div>
              <strong>
                Maintenance requests
              </strong>

              <span>
                Currently requiring attention
              </span>
            </div>

            <span
              className={
                dashboard.maintenance.open > 0
                  ? "status"
                  : "status resolved"
              }
            >
              {dashboard.maintenance.open > 0
                ? `${dashboard.maintenance.open} OPEN`
                : "ALL CLEAR"}
            </span>

          </div>

        </div>

      </div>

    </div>
  );
}

export default Dashboard;