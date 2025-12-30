
export enum Category {
  RAW_MATERIAL = 'Raw Material',
  WIP = 'Work in Progress',
  FINISHED_GOOD = 'Finished Good',
  PACKAGING = 'Packaging'
}

export enum Unit {
  KG = 'kg',
  PIECE = 'piece',
  LITER = 'liter',
  BOX = 'box',
  METER = 'meter'
}

export interface Product {
  _id?: string;
  id?: string; // For backward compatibility
  name: string;
  category: Category;
  unit: Unit;
  price: number;
  minStockLevel: number;
  currentStock: number;
  supplierId: string | { _id: string; name: string };
  createdAt?: string;
  updatedAt?: string;
}

export interface Supplier {
  _id?: string;
  id?: string; // For backward compatibility
  name: string;
  phone: string;
  email?: string;
  address?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface StockTransaction {
  _id?: string;
  id?: string; // For backward compatibility
  productId: string | { _id: string; name: string };
  type: 'IN' | 'OUT';
  quantity: number;
  date: string;
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface User {
  _id?: string;
  id?: string; // For backward compatibility
  name: string;
  email: string;
  role: 'ADMIN' | 'MANAGER' | 'STAFF';
  isPremium?: boolean;
  status?: 'ONLINE' | 'OFFLINE';
  lastLogin?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface UserActivity {
  _id?: string;
  id?: string; // For backward compatibility
  userId: string | { _id: string; name: string; email: string; role: string };
  userName: string;
  type: 'LOGIN' | 'LOGOUT';
  timestamp: string;
  ipAddress?: string;
  userAgent?: string;
  createdAt?: string;
}

export interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
}
