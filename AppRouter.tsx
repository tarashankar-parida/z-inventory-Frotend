import React, { useEffect, useState } from 'react';
import { useAuth } from './contexts/AuthContext';
import Login from './components/Login';
import AdminLogin from './components/AdminLogin';
import App from './App';

const AppRouter: React.FC = () => {
  const { auth } = useAuth();
  const [isAdminRoute, setIsAdminRoute] = useState(false);

  useEffect(() => {
    // Check if we're on admin route
    const path = window.location.pathname;
    const adminRoute = path === '/admin' || path.startsWith('/admin/');
    setIsAdminRoute(adminRoute);
  }, []);

  // If authenticated, show main app
  if (auth.isAuthenticated) {
    return <App />;
  }

  // Show admin login for /admin route, regular login otherwise
  if (isAdminRoute) {
    return <AdminLogin />;
  }

  return <Login />;
};

export default AppRouter;

