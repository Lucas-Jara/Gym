"use client"

import { createContext, useContext, useEffect, useState } from "react";

interface User {
  email: string;
  role: "admin" | "user";
}

interface AuthContextType {
  login: (email: string, password: string) => boolean;
  logout: () => void;
  isAuthenticated: boolean;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const savedUser = localStorage.getItem("isAuthenticated");
      if (savedUser) {
        setIsAuthenticated(JSON.parse(savedUser));
      }
    } catch (error) {
      console.error("Error cargando sesión:", error);
    } finally {
      setLoading(false); // Siempre termina la carga
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("isAuthenticated", String(isAuthenticated));
    } catch (error) {
      console.error("Failed to save auth state:", error);
    }
  }, [isAuthenticated]);

  const login = (email: string, password: string): boolean => {
    if (email === "admin@gmail.com" && password === "admin123") {
      setIsAuthenticated(true);
      return true;
    }
    return false;
  };

  const logout = () => {
    if (window.confirm("¿Estás seguro que deseas cerrar sesión?")) {
      setIsAuthenticated(false);
      localStorage.removeItem("isAuthenticated");
    }
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        login,
        logout,
        loading
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) { throw new Error("useAuth must be used within AuthProvider"); }
  return context;
};
