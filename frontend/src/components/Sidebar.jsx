import {
  LayoutDashboard,
  Building2,
  Users,
  FileText,
  CreditCard,
  Wrench,
  Info,
  LogOut,
} from "lucide-react";

function Sidebar({ activePage, onNavigate, onLogout }) {
  const navigation = [
    {
      label: "Overview",
      icon: LayoutDashboard,
      page: "dashboard",
    },
    {
      label: "Properties",
      icon: Building2,
      page: "properties",
    },
    {
      label: "Tenants",
      icon: Users,
      page: "tenants",
    },
    {
      label: "Leases",
      icon: FileText,
      page: "leases",
    },
    {
      label: "Payments",
      icon: CreditCard,
      page: "payments",
    },
    {
      label: "Maintenance",
      icon: Wrench,
      page: "maintenance",
    },
    {
      label: "About",
      icon: Info,
      page: "about",
    },
  ];

  return (
    <aside className="sidebar">

      <div className="sidebar-brand">
        <div className="sidebar-logo">
          R
        </div>

        <span>RentFlow</span>
      </div>

      <nav className="sidebar-nav">
        <p className="nav-label">MANAGE</p>

        {navigation.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.page}
              className={`nav-item ${
                activePage === item.page ? "active" : ""
              }`}
              onClick={() => onNavigate(item.page)}
            >
              <Icon size={18} strokeWidth={1.8} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="sidebar-bottom">

        <div className="manager-card">
          <div className="manager-avatar">
            M
          </div>

          <div>
            <strong>Manager</strong>
            <span>Property Manager</span>
          </div>
        </div>

        <button
          className="logout-button"
          onClick={onLogout}
        >
          <LogOut size={17} />
          <span>Sign out</span>
        </button>

      </div>

    </aside>
  );
}

export default Sidebar;