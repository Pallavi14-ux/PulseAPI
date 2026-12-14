import {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

import api from "../api/axios";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Verify existing login when application starts
  useEffect(() => {
    let cancelled = false;

    const loadUser = async () => {
      const token = localStorage.getItem(
        "pulseapi_token"
      );

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await api.get("/auth/me");

        if (!cancelled) {
          setUser(response.data.user);
        }

      } catch {
        if (!cancelled) {
          localStorage.removeItem("pulseapi_token");
          setUser(null);
        }

      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadUser();

    const handleUnauthorized = () => {
      setUser(null);
    };

    window.addEventListener(
      "pulseapi:unauthorized",
      handleUnauthorized
    );

    return () => {
      cancelled = true;

      window.removeEventListener(
        "pulseapi:unauthorized",
        handleUnauthorized
      );
    };
  }, []);

  // Login
  const login = async (email, password) => {
    const response = await api.post("/auth/login", {
      email,
      password
    });

    localStorage.setItem(
      "pulseapi_token",
      response.data.token
    );

    setUser(response.data.user);

    return response.data;
  };

  // Register
  const register = async (name, email, password) => {
    const response = await api.post("/auth/register", {
      name,
      email,
      password
    });

    localStorage.setItem(
      "pulseapi_token",
      response.data.token
    );

    setUser(response.data.user);

    return response.data;
  };

  // Logout
  const logout = () => {
    localStorage.removeItem("pulseapi_token");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
};