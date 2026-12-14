import { NavLink } from "react-router-dom";

import {
  Activity,
  LayoutDashboard,
  Globe,
  BarChart3,
  History,
  LogOut,
  X
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

const Sidebar = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth();

  const menuItems = [
    {
      name: "Dashboard",
      path: "/dashboard",
      icon: LayoutDashboard
    },
    {
      name: "API Monitors",
      path: "/monitors",
      icon: Globe
    },
    {
      name: "Analytics",
      path: "/analytics",
      icon: BarChart3
    },
    {
      name: "Check History",
      path: "/history",
      icon: History
    }
  ];

  return (
    <aside
      className={`sidebar ${isOpen ? "sidebar-open" : ""}`}
    >

      <div className="sidebar-brand">

        <div className="brand-icon">
          <Activity size={26} />
        </div>

        <span>PulseAPI</span>

        <button
          className="sidebar-close"
          onClick={onClose}
          aria-label="Close navigation"
        >
          <X size={22} />
        </button>

      </div>

      <div className="sidebar-content">

        <p className="sidebar-label">
          WORKSPACE
        </p>

        <nav className="sidebar-nav">

          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? "active" : ""}`
                }
              >
                <Icon size={20} />

                <span>{item.name}</span>
              </NavLink>
            );
          })}

        </nav>

      </div>

      <div className="sidebar-bottom">

        <div className="workspace-card">

          <div className="workspace-title">
            <Activity size={16} />

            <span>Monitoring Workspace</span>
          </div>

          <p>PulseAPI v1.0</p>

        </div>

        <div className="sidebar-user">

          <div className="user-avatar">
            {user?.name?.charAt(0).toUpperCase() || "U"}
          </div>

          <div className="sidebar-user-info">

            <h4>{user?.name || "User"}</h4>

            <p>{user?.email}</p>

          </div>

        </div>

        <button
          className="logout-button"
          onClick={logout}
        >
          <LogOut size={19} />

          <span>Logout</span>
        </button>

      </div>

    </aside>
  );
};

export default Sidebar;