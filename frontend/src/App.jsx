import {
  Routes,
  Route,
  Navigate
} from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Monitors from "./pages/Monitors";
import Analytics from "./pages/Analytics";
import History from "./pages/History";

import ProtectedRoute from "./components/ProtectedRoute";

import MainLayout from "./layouts/MainLayout";
import MonitorDetails from "./pages/MonitorDetails";
const App = () => {
  return (
    <Routes>

      {/* Default route */}

      <Route
        path="/"
        element={<Navigate to="/dashboard" replace />}
      />

      {/* Public routes */}

      <Route
        path="/login"
        element={<Login />}
      />

      <Route
        path="/register"
        element={<Register />}
      />

      {/* Protected routes */}

      <Route element={<ProtectedRoute />}>

        <Route element={<MainLayout />}>

          <Route
            path="/dashboard"
            element={<Dashboard />}
          />

          <Route
            path="/monitors"
            element={<Monitors />}
          />
          
          <Route
  path="/monitors/:id"
  element={<MonitorDetails />}
/>
          <Route
            path="/analytics"
            element={<Analytics />}
          />

          <Route
            path="/history"
            element={<History />}
          />

        </Route>

      </Route>

      {/* Unknown routes */}

      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />

    </Routes>
  );
};

export default App;