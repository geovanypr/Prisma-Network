import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, PortalCustomer, admins as initialAdminsData, initialPortalCustomers } from '../data/sampleData';

type LoggedUser = { type: 'admin'; data: User } | { type: 'customer'; data: PortalCustomer } | null;

interface AuthContextType {
  user: LoggedUser;
  admins: User[];
  portalCustomers: PortalCustomer[];
  login: (email: string, password: string) => boolean;
  loginAsCustomer: (email: string, password: string) => boolean;
  logout: () => void;
  isAuthenticated: boolean;
  isCustomer: boolean;
  isAdmin: boolean;
  registerCustomer: (data: Omit<PortalCustomer, 'id' | 'avatar' | 'registeredDate'>) => boolean;
  updatePortalCustomer: (id: string, updates: Partial<Pick<PortalCustomer, 'name' | 'phone' | 'company' | 'rnc' | 'address' | 'password'>>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<LoggedUser>(null);
  const [allAdmins, setAllAdmins] = useState<User[]>(initialAdminsData);
  const [portalCustomers, setPortalCustomers] = useState<PortalCustomer[]>(initialPortalCustomers);

  useEffect(() => {
    return () => {
      setUser(null);
    };
  }, []);

  const login = (email: string, password: string): boolean => {
    const foundUser = allAdmins.find(u => u.email === email && u.password === password);
    if (foundUser) {
      setUser({ type: 'admin', data: foundUser });
      return true;
    }
    return false;
  };

  const loginAsCustomer = (email: string, password: string): boolean => {
    const foundCustomer = portalCustomers.find(c => c.email === email && c.password === password);
    if (foundCustomer) {
      setUser({ type: 'customer', data: foundCustomer });
      return true;
    }
    return false;
  };

  const logout = () => {
    setUser(null);
  };

  const registerCustomer = (data: Omit<PortalCustomer, 'id' | 'avatar' | 'registeredDate'>): boolean => {
    const exists = portalCustomers.some(c => c.email === data.email);
    if (exists) return false;
    
    const newId = `PC-${String(portalCustomers.length + 1).padStart(3, '0')}`;
    const avatar = data.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
    const newCustomer: PortalCustomer = {
      ...data,
      id: newId,
      avatar,
      registeredDate: new Date().toISOString().split('T')[0],
    };
    setPortalCustomers(prev => [...prev, newCustomer]);
    return true;
  };

  const updatePortalCustomer = (id: string, updates: Partial<Pick<PortalCustomer, 'name' | 'phone' | 'company' | 'rnc' | 'address' | 'password'>>) => {
    setPortalCustomers(prev =>
      prev.map(c => {
        if (c.id !== id) return c;
        const updated = { ...c, ...updates };
        // Recalculate avatar if name changed
        if (updates.name) {
          updated.avatar = updates.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
        }
        return updated;
      })
    );
    // Also update the logged-in user object in state
    setUser(prev => {
      if (!prev || prev.type !== 'customer' || prev.data.id !== id) return prev;
      const updatedData = { ...prev.data, ...updates };
      if (updates.name) {
        updatedData.avatar = updates.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
      }
      return { type: 'customer', data: updatedData };
    });
  };

  return (
    <AuthContext.Provider value={{
      user,
      admins: allAdmins,
      portalCustomers,
      login,
      loginAsCustomer,
      logout,
      isAuthenticated: !!user,
      isCustomer: user?.type === 'customer',
      isAdmin: user?.type === 'admin',
      registerCustomer,
      updatePortalCustomer,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
