
import {
  CheckCircle,
  ShoppingBag,
  LayoutGrid,
  Globe,
  User,
  DollarSign,
  Wallet,
  BarChart2,
  Users as UserGroupIcon,
  Settings,
  HelpCircle,
  MessageSquare
} from 'lucide-react';
import { MenuItem, Product } from './types.ts';

export const MENU_ITEMS: MenuItem[] = [
  { id: 'checkout', label: 'Sell', icon: CheckCircle },
  { id: 'orders', label: 'Orders', icon: ShoppingBag, badge: '29', badgeColor: 'gray' },
  { id: 'products', label: 'Products', icon: LayoutGrid },
  { id: 'customers', label: 'Customers', icon: User },
  { id: 'transactions', label: 'Transactions', icon: DollarSign },
  { id: 'online-catalog', label: 'Online Catalog', icon: Globe },
  { id: 'finance', label: 'Finances', icon: Wallet, badge: 'BETA', badgeColor: 'blue' },
  { id: 'analytics', label: 'Analytics', icon: BarChart2 },
  { id: 'users', label: 'Users', icon: UserGroupIcon },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const MOCK_SALES_DATA = {
  today: 36643.00,
  saleCount: 20,
  yesterday: 86123.31,
  thisMonth: 3269223.61
};

export const MOCK_STOCK_DATA = {
  registeredProducts: 856,
  amountInStock: 1749434.70,
  availableItems: 190
};

export const CATEGORIES = ['ALL', 'HIGHLIGHTS', 'CHOCOLATE', 'COFFEE AND BEANS', 'SUPPLIES', 'PURREE', 'PACKAGING'];

export const MOCK_PRODUCTS: Product[] = [
  {
    id: '1',
    name: '1kg Aviko Shoestring Fries 7mm',
    code: '6973131179669',
    price: 129.00,
    stock: 79,
    expiry: 'May 4, 2027',
    category: 'FROZEN FRIES & MOZZA',
    imageColor: 'bg-yellow-100',
    isStarred: true
  },
  {
    id: '2',
    name: 'Aviko BOX i Shoestring Fries 7mm 1kgx10',
    code: '6973131179669',
    price: 990.00,
    stock: 126,
    expiry: 'Jun 9, 2027',
    category: 'FROZEN FRIES & MOZZA',
    imageColor: 'bg-blue-100',
    isStarred: true
  },
  {
    id: '3',
    name: "Beryl's 1kg 8800cts Dark Chocolate Chips",
    code: '9556247518194',
    price: 350.00,
    stock: 13,
    expiry: 'Jan 9, 2027',
    category: 'TOPPINGS & SINKERS',
    imageColor: 'bg-amber-800',
    isStarred: true
  }
];
