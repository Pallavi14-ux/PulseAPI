import { useState } from "react";

import { Outlet } from "react-router-dom";

import Sidebar from "../components/Sidebar";

import Navbar from "../components/Navbar";

import "../styles/layout.css";

const MainLayout = () => {

  const [sidebarOpen, setSidebarOpen] =
    useState(false);

  return (
    <div className="app-layout">

      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="main-area">

        <Navbar
          onMenuClick={() => setSidebarOpen(true)}
        />

        <main className="main-content">

          <Outlet />

        </main>

      </div>

    </div>
  );
};

export default MainLayout;