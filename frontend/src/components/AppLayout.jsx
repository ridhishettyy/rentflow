import Sidebar from "./Sidebar";

function AppLayout({
  activePage,
  onNavigate,
  onLogout,
  children,
}) {
  return (
    <div className="app-layout">

      <Sidebar
        activePage={activePage}
        onNavigate={onNavigate}
        onLogout={onLogout}
      />

      <main className="main-content">
        {children}
      </main>

    </div>
  );
}

export default AppLayout;