import { useLocation } from "react-router-dom";

import {
  Menu,
  Activity
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

const Navbar = ({ onMenuClick }) => {
  const { user } = useAuth();

  const location = useLocation();

  const pageTitles = {
    "/dashboard": "Dashboard",
    "/monitors": "API Monitors",
    "/analytics": "Analytics",
    "/history": "Check History"
  };

  const pageTitle =
    pageTitles[location.pathname] ||
    (
      location.pathname.startsWith("/monitors/")
        ? "Monitor Details"
        : "PulseAPI"
    );

  return (
    <header className="navbar">

      <div className="navbar-left">

        <button
          className="menu-button"
          onClick={onMenuClick}
          aria-label="Open navigation"
        >
          <Menu size={24} />
        </button>

        <h2>{pageTitle}</h2>

      </div>

      <div className="navbar-right">

        <div className="navbar-workspace">

          <Activity size={17} />

          <span>Monitoring Workspace</span>

        </div>

        <div className="navbar-divider"></div>

        <div className="navbar-profile">

          <div className="user-avatar">
            {user?.name?.charAt(0).toUpperCase() || "U"}
          </div>

          <div className="navbar-user-info">

            <h4>{user?.name || "User"}</h4>

            <p>Member</p>

          </div>

        </div>

      </div>

    </header>
  );
};

export default Navbar;