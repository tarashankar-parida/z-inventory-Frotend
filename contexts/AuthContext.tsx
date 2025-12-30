
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { AuthState, User, UserActivity } from '../types';
import { authAPI, adminAuthAPI, usersAPI, activitiesAPI } from '../services/api';

interface AuthContextType {
  auth: AuthState;
  allUsers: User[];
  activities: UserActivity[];
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, role?: string) => Promise<void>;
  adminLogin: (email: string, password: string) => Promise<void>;
  adminRegister: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  deleteUser: (userId: string) => Promise<void>;
  clearActivities: () => Promise<void>;
  upgradeToPremium: () => Promise<void>;
  refreshUsers: () => Promise<void>;
  refreshActivities: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [auth, setAuth] = useState<AuthState>({ isAuthenticated: false, user: null });
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [activities, setActivities] = useState<UserActivity[]>([]);

  // Normalize user object (convert _id to id for compatibility)
  const normalizeUser = (user: any): User => {
    return {
      ...user,
      id: user._id || user.id,
      lastLogin: user.lastLogin ? new Date(user.lastLogin).toISOString() : undefined,
    };
  };

  // Normalize activity object
  const normalizeActivity = (activity: any): UserActivity => {
    return {
      ...activity,
      id: activity._id || activity.id,
      userId: typeof activity.userId === 'object' ? activity.userId._id : activity.userId,
      userName: activity.userName || (typeof activity.userId === 'object' ? activity.userId.name : ''),
      timestamp: activity.timestamp || activity.createdAt,
    };
  };

  const refreshUsers = async () => {
    try {
      const users = await usersAPI.getAll();
      setAllUsers(users.map(normalizeUser));
    } catch (error) {
      console.error('Failed to refresh users:', error);
    }
  };

  const refreshActivities = async () => {
    try {
      const activitiesData = await activitiesAPI.getAll(100);
      setActivities(activitiesData.map(normalizeActivity));
    } catch (error) {
      console.error('Failed to refresh activities:', error);
    }
  };

  // Check if user is already logged in
  useEffect(() => {
    const token = localStorage.getItem('z_auth_token');
    if (token) {
      authAPI.getCurrentUser()
        .then((user) => {
          const userObj = normalizeUser(user);
          setAuth({ isAuthenticated: true, user: userObj });
          if (userObj.role === 'ADMIN') {
            refreshUsers();
            refreshActivities();
          }
        })
        .catch(() => {
          localStorage.removeItem('z_auth_token');
          setAuth({ isAuthenticated: false, user: null });
        });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const response = await authAPI.login(email, password);
      const userObj = normalizeUser(response.user);
      
      localStorage.setItem('z_auth_token', response.token);
      setAuth({ isAuthenticated: true, user: userObj });

      // If admin, load users and activities
      if (userObj.role === 'ADMIN') {
        await refreshUsers();
        await refreshActivities();
      }
    } catch (error: any) {
      throw new Error(error.message || 'Login failed');
    }
  };

  const register = async (name: string, email: string, password: string, role?: string) => {
    try {
      const response = await authAPI.register({ name, email, password, role });
      const userObj = normalizeUser(response.user);
      
      localStorage.setItem('z_auth_token', response.token);
      setAuth({ isAuthenticated: true, user: userObj });

      // If admin, load users and activities
      if (userObj.role === 'ADMIN') {
        await refreshUsers();
        await refreshActivities();
      }
    } catch (error: any) {
      throw new Error(error.message || 'Registration failed');
    }
  };

  const adminLogin = async (email: string, password: string) => {
    try {
      const response = await adminAuthAPI.login(email, password);
      const userObj = normalizeUser(response.user);
      
      if (userObj.role !== 'ADMIN') {
        throw new Error('Admin access required');
      }
      
      localStorage.setItem('z_auth_token', response.token);
      setAuth({ isAuthenticated: true, user: userObj });

      // Load users and activities for admin
      await refreshUsers();
      await refreshActivities();
      
      // Redirect to main app after successful login
      if (typeof window !== 'undefined') {
        window.history.pushState({}, '', '/');
      }
    } catch (error: any) {
      throw new Error(error.message || 'Admin login failed');
    }
  };

  const adminRegister = async (name: string, email: string, password: string) => {
    try {
      const response = await adminAuthAPI.register({ name, email, password });
      const userObj = normalizeUser(response.user);
      
      localStorage.setItem('z_auth_token', response.token);
      setAuth({ isAuthenticated: true, user: userObj });

      // Load users and activities for admin
      await refreshUsers();
      await refreshActivities();
      
      // Redirect to main app after successful registration
      if (typeof window !== 'undefined') {
        window.history.pushState({}, '', '/');
      }
    } catch (error: any) {
      throw new Error(error.message || 'Admin registration failed');
    }
  };

  const logout = async () => {
    try {
      if (auth.user) {
        await usersAPI.logout();
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      localStorage.removeItem('z_auth_token');
      setAuth({ isAuthenticated: false, user: null });
      setAllUsers([]);
      setActivities([]);
    }
  };

  const deleteUser = async (userId: string) => {
    try {
      await usersAPI.delete(userId);
      await refreshUsers();
      await refreshActivities();
    } catch (error: any) {
      throw new Error(error.message || 'Failed to delete user');
    }
  };

  const clearActivities = async () => {
    try {
      await activitiesAPI.clearAll();
      setActivities([]);
    } catch (error: any) {
      throw new Error(error.message || 'Failed to clear activities');
    }
  };

  const upgradeToPremium = async () => {
    if (auth.user && auth.user._id) {
      try {
        const updatedUser = await usersAPI.update(auth.user._id, { isPremium: true });
        const userObj = normalizeUser(updatedUser);
        setAuth({ ...auth, user: userObj });
      } catch (error: any) {
        throw new Error(error.message || 'Failed to upgrade to premium');
      }
    }
  };

  return (
    <AuthContext.Provider value={{ 
      auth, 
      allUsers, 
      activities, 
      login, 
      register,
      adminLogin,
      adminRegister,
      logout, 
      deleteUser, 
      clearActivities, 
      upgradeToPremium,
      refreshUsers,
      refreshActivities
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
