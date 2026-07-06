import { createContext, useContext, useState, ReactNode } from 'react';

interface Order {
  id: string;
  customer: string;
  product: string;
  amount: string;
  status: 'new' | 'confirmed' | 'dispatched' | 'delivered';
  date: string;
  phone: string;
  email: string;
  address: string;
  city: string;
}

interface Product {
  id: number;
  name: string;
  price: string;
  stock: number;
  category: string;
  status: 'active' | 'out_of_stock';
  description?: string;
  image?: string;
  variants?: {
    colors?: string[];
    sizes?: string[];
    storage?: string[];
  };
}

interface Customer {
  id: number;
  name: string;
  phone: string;
  email: string;
  city: string;
  orders: number;
  totalSpent: string;
  tag: 'VIP' | 'Regular' | 'New';
}

interface Chat {
  id: number;
  name: string;
  lastMessage: string;
  time: string;
  unread: number;
  status: 'active' | 'resolved' | 'pending';
}

interface DataContextType {
  // Orders
  orders: Order[];
  addOrder: (order: Omit<Order, 'id'>) => void;
  updateOrderStatus: (id: string, status: Order['status']) => void;

  // Products
  products: Product[];
  addProduct: (product: Omit<Product, 'id'>) => void;
  updateProduct: (id: number, updates: Partial<Product>) => void;
  deleteProduct: (id: number) => void;

  // Customers
  customers: Customer[];
  addCustomer: (customer: Omit<Customer, 'id'>) => void;
  updateCustomer: (id: number, updates: Partial<Customer>) => void;

  // Chats
  chats: Chat[];
  updateChatStatus: (id: number, status: Chat['status']) => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

const initialOrders: Order[] = [
  {
    id: '#1001',
    customer: 'Rahul Kumar',
    product: 'iPhone 15 Pro',
    amount: 'PKR 129,999',
    status: 'new',
    date: '2026-04-25',
    phone: '+92 300 1234567',
    email: 'rahul@example.com',
    address: 'House 123, Street 45, Block A',
    city: 'Karachi'
  },
  {
    id: '#1002',
    customer: 'Priya Sharma',
    product: 'Samsung TV',
    amount: 'PKR 45,000',
    status: 'confirmed',
    date: '2026-04-25',
    phone: '+92 301 2345678',
    email: 'priya@example.com',
    address: 'Flat 567, Garden Town',
    city: 'Lahore'
  },
  {
    id: '#1003',
    customer: 'Amit Patel',
    product: 'MacBook Pro',
    amount: 'PKR 189,000',
    status: 'dispatched',
    date: '2026-04-24',
    phone: '+92 302 3456789',
    email: 'amit@example.com',
    address: 'Plot 890, F-7 Markaz',
    city: 'Islamabad'
  },
  {
    id: '#1004',
    customer: 'Neha Gupta',
    product: 'AirPods Pro',
    amount: 'PKR 24,900',
    status: 'delivered',
    date: '2026-04-23',
    phone: '+92 303 4567890',
    email: 'neha@example.com',
    address: 'House 234, Canal Road',
    city: 'Faisalabad'
  },
  {
    id: '#1005',
    customer: 'Vikram Singh',
    product: 'iPad Air',
    amount: 'PKR 59,900',
    status: 'new',
    date: '2026-04-25',
    phone: '+92 304 5678901',
    email: 'vikram@example.com',
    address: 'Shop 12, Main Bazaar',
    city: 'Multan'
  },
];

const initialProducts: Product[] = [
  {
    id: 1,
    name: 'iPhone 15 Pro',
    price: 'PKR 129,999',
    stock: 15,
    category: 'Electronics',
    status: 'active',
    image: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=400&h=400&fit=crop',
    description: 'Latest iPhone with A17 Pro chip and titanium design',
    variants: {
      colors: ['Black', 'White', 'Blue', 'Natural Titanium'],
      storage: ['128GB', '256GB', '512GB', '1TB']
    }
  },
  {
    id: 2,
    name: 'Samsung TV 55"',
    price: 'PKR 45,000',
    stock: 8,
    category: 'Electronics',
    status: 'active',
    image: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=400&h=400&fit=crop',
    description: '4K UHD Smart TV with HDR support'
  },
  {
    id: 3,
    name: 'MacBook Pro M3',
    price: 'PKR 189,000',
    stock: 5,
    category: 'Computers',
    status: 'active',
    image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400&h=400&fit=crop',
    description: 'Powerful laptop with M3 chip for professionals',
    variants: {
      colors: ['Space Gray', 'Silver'],
      storage: ['256GB', '512GB', '1TB']
    }
  },
  {
    id: 4,
    name: 'AirPods Pro',
    price: 'PKR 24,900',
    stock: 25,
    category: 'Accessories',
    status: 'active',
    image: 'https://images.unsplash.com/photo-1606841837239-c5a1a4a07af7?w=400&h=400&fit=crop',
    description: 'Premium wireless earbuds with noise cancellation'
  },
  {
    id: 5,
    name: 'iPad Air',
    price: 'PKR 59,900',
    stock: 12,
    category: 'Tablets',
    status: 'active',
    image: 'https://images.unsplash.com/photo-1585790050230-5dd28404f8f4?w=400&h=400&fit=crop',
    description: 'Lightweight tablet perfect for work and play',
    variants: {
      colors: ['Space Gray', 'Starlight', 'Pink', 'Purple', 'Blue'],
      storage: ['64GB', '256GB']
    }
  },
  {
    id: 6,
    name: 'Sony Headphones',
    price: 'PKR 19,999',
    stock: 0,
    category: 'Accessories',
    status: 'out_of_stock',
    image: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=400&h=400&fit=crop',
    description: 'Premium over-ear headphones with superior sound quality'
  },
];

const initialCustomers: Customer[] = [
  { id: 1, name: 'Rahul Kumar', phone: '+92 300 1234567', email: 'rahul@example.com', city: 'Karachi', orders: 12, totalSpent: 'PKR 245,000', tag: 'VIP' },
  { id: 2, name: 'Priya Sharma', phone: '+92 301 2345678', email: 'priya@example.com', city: 'Lahore', orders: 8, totalSpent: 'PKR 120,000', tag: 'Regular' },
  { id: 3, name: 'Amit Patel', phone: '+92 302 3456789', email: 'amit@example.com', city: 'Islamabad', orders: 15, totalSpent: 'PKR 380,000', tag: 'VIP' },
  { id: 4, name: 'Neha Gupta', phone: '+92 303 4567890', email: 'neha@example.com', city: 'Faisalabad', orders: 5, totalSpent: 'PKR 65,000', tag: 'Regular' },
  { id: 5, name: 'Vikram Singh', phone: '+92 304 5678901', email: 'vikram@example.com', city: 'Multan', orders: 3, totalSpent: 'PKR 45,000', tag: 'New' },
];

const initialChats: Chat[] = [
  { id: 1, name: 'Rahul Kumar', lastMessage: 'Do you have the product in stock?', time: '2m ago', unread: 3, status: 'active' },
  { id: 2, name: 'Priya Sharma', lastMessage: 'When will my order be delivered?', time: '15m ago', unread: 1, status: 'active' },
  { id: 3, name: 'Amit Patel', lastMessage: 'Thank you!', time: '1h ago', unread: 0, status: 'resolved' },
  { id: 4, name: 'Neha Gupta', lastMessage: 'I want to place an order', time: '2h ago', unread: 2, status: 'active' },
  { id: 5, name: 'Vikram Singh', lastMessage: 'What are the prices?', time: '3h ago', unread: 0, status: 'pending' },
];

export function DataProvider({ children }: { children: ReactNode }) {
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [customers, setCustomers] = useState<Customer[]>(initialCustomers);
  const [chats, setChats] = useState<Chat[]>(initialChats);

  const addOrder = (order: Omit<Order, 'id'>) => {
    const newId = `#${1000 + orders.length + 1}`;
    setOrders([...orders, { ...order, id: newId }]);
  };

  const updateOrderStatus = (id: string, status: Order['status']) => {
    setOrders(orders.map(order =>
      order.id === id ? { ...order, status } : order
    ));
  };

  const addProduct = (product: Omit<Product, 'id'>) => {
    const newId = Math.max(...products.map(p => p.id)) + 1;
    setProducts([...products, { ...product, id: newId }]);
  };

  const updateProduct = (id: number, updates: Partial<Product>) => {
    setProducts(products.map(product =>
      product.id === id ? { ...product, ...updates } : product
    ));
  };

  const deleteProduct = (id: number) => {
    setProducts(products.filter(product => product.id !== id));
  };

  const addCustomer = (customer: Omit<Customer, 'id'>) => {
    const newId = Math.max(...customers.map(c => c.id)) + 1;
    setCustomers([...customers, { ...customer, id: newId }]);
  };

  const updateCustomer = (id: number, updates: Partial<Customer>) => {
    setCustomers(customers.map(customer =>
      customer.id === id ? { ...customer, ...updates } : customer
    ));
  };

  const updateChatStatus = (id: number, status: Chat['status']) => {
    setChats(chats.map(chat =>
      chat.id === id ? { ...chat, status } : chat
    ));
  };

  return (
    <DataContext.Provider value={{
      orders,
      addOrder,
      updateOrderStatus,
      products,
      addProduct,
      updateProduct,
      deleteProduct,
      customers,
      addCustomer,
      updateCustomer,
      chats,
      updateChatStatus,
    }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within DataProvider');
  }
  return context;
}
