import { Outlet, useNavigate } from "react-router-dom";
import Sidebar from "./Sidebar";

export default function DashboardLayout() {
  const navigate = useNavigate();
  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#fbfaff" }}>
      <Sidebar onLogout={() => navigate("/login")} />
      <main style={{ flex: 1, minWidth: 0 }}>
        <Outlet />
      </main>
    </div>
  );
}