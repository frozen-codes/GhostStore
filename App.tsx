
import React, { useState, useEffect } from 'react';
import { ViewState, UserRole, Product, CartItem, Order, SalesData, StoreProfile } from './types';
import { ShoppingBag, Store, User, Menu, X, Home, List, TrendingUp, LogOut, QrCode, Users, Zap, Truck } from 'lucide-react';
import { CustomerHome, ProductDetail, CartView } from './components/CustomerViews';
import { SellerInventory, SellerAnalytics, SellerPOS, SellerOrders, ShopSetupModal, SellerMarketing, SellerCommunity, SellerDelivery } from './components/SellerViews';

// Enhanced Mock Data with Distance and Pre-Order status
const INITIAL_PRODUCTS: Product[] = [
  { id: '1', name: 'Artisan Cookies', category: 'Food', price: 12, stock: 20, image: 'https://picsum.photos/400/400?random=1', description: 'Homemade chocolate chip cookies with organic flour.', sellerId: 's1', rating: 4.8, reviews: 120, distance: 0.5, isPreOrder: false },
  { id: '2', name: 'Wool Scarf', category: 'Handmade', price: 45, stock: 5, image: 'https://picsum.photos/400/400?random=2', description: 'Hand-knitted wool scarf, perfect for winter.', sellerId: 's1', rating: 5.0, reviews: 34, distance: 2.1, isPreOrder: true },
  { id: '3', name: 'Vintage Lamp', category: 'Home', price: 85, stock: 1, image: 'https://picsum.photos/400/400?random=3', description: 'Restored 1970s desk lamp. Fully functional.', sellerId: 's2', rating: 4.5, reviews: 12, distance: 0.8, isPreOrder: false },
  { id: '4', name: 'Sourdough Bread', category: 'Food', price: 8, stock: 0, image: 'https://picsum.photos/400/400?random=4', description: 'Freshly baked sourdough, crispy crust.', sellerId: 's1', rating: 4.9, reviews: 200, distance: 0.2, isPreOrder: false },
];

const MOCK_SALES_DATA: SalesData[] = [
    { date: 'Mon', online: 120, offline: 50 },
    { date: 'Tue', online: 150, offline: 80 },
    { date: 'Wed', online: 90, offline: 120 },
    { date: 'Thu', online: 200, offline: 90 },
    { date: 'Fri', online: 280, offline: 150 },
    { date: 'Sat', online: 350, offline: 300 },
    { date: 'Sun', online: 300, offline: 280 },
];

const MOCK_ORDERS: Order[] = [
    { id: '101', customerName: 'Alice Smith', items: [], total: 45.00, status: 'PENDING', date: 'Today, 10:30 AM', type: 'ONLINE' },
    { id: '102', customerName: 'Bob Jones', items: [], total: 12.00, status: 'CONFIRMED', date: 'Yesterday', type: 'ONLINE' },
];

export default function App() {
  // --- State ---
  const [role, setRole] = useState<UserRole>(UserRole.CUSTOMER);
  const [view, setView] = useState<ViewState>('HOME');
  
  // Data State
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>(MOCK_ORDERS);
  const [salesData, setSalesData] = useState<SalesData[]>(MOCK_SALES_DATA);
  const [storeProfile, setStoreProfile] = useState<StoreProfile | null>(null);
  const [showSetupModal, setShowSetupModal] = useState(false);
  
  // Navigation State
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // --- Handlers ---
  const handleAddToCart = (product: Product) => {
    if (role === UserRole.SELLER) return;
    setCart(prev => {
      const existing = prev.find(p => p.id === product.id);
      if (existing) {
        return prev.map(p => p.id === product.id ? { ...p, quantity: p.quantity + 1 } : p);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const handleRemoveFromCart = (id: string) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const handleCheckout = () => {
    alert("Order placed successfully! 🎉");
    setCart([]);
    setView('HOME');
  };

  const handleProductClick = (p: Product) => {
    setSelectedProduct(p);
    setView('PRODUCT_DETAILS');
  };

  const handleAddProduct = (p: Product) => {
    setProducts(prev => [p, ...prev]);
  };
  
  const handleUpdateProduct = (id: string, updates: Partial<Product>) => {
    setProducts(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
  };

  const handleDeleteProduct = (id: string) => {
    setProducts(prev => prev.filter(p => p.id !== id));
  };

  const handleRecordSale = (amount: number) => {
     setSalesData(prev => {
         const newData = [...prev];
         const today = newData[newData.length - 1];
         today.offline += amount;
         return newData;
     });
     alert("Sale recorded!");
  };

  const handleStoreSetup = (profile: StoreProfile) => {
      setStoreProfile(profile);
      setShowSetupModal(false);
      alert("Shop Setup Complete! You are ready to sell.");
  };

  const toggleRole = () => {
    const newRole = role === UserRole.CUSTOMER ? UserRole.SELLER : UserRole.CUSTOMER;
    setRole(newRole);
    if (newRole === UserRole.SELLER) {
        setView('SELLER_DASHBOARD');
        // Feature 1: Trigger Setup if no profile
        if (!storeProfile) setShowSetupModal(true);
    } else {
        setView('HOME');
    }
    setMobileMenuOpen(false);
  };

  // --- Render Helpers ---
  const renderCustomerContent = () => {
    switch (view) {
      case 'HOME': return <CustomerHome products={products} onProductClick={handleProductClick} onAddToCart={handleAddToCart} />;
      case 'PRODUCT_DETAILS': 
        return selectedProduct ? <ProductDetail product={selectedProduct} onBack={() => setView('HOME')} onAddToCart={handleAddToCart} /> : null;
      case 'CART': return <CartView cart={cart} onCheckout={handleCheckout} onRemove={handleRemoveFromCart} />;
      default: return <CustomerHome products={products} onProductClick={handleProductClick} onAddToCart={handleAddToCart} />;
    }
  };

  const renderSellerContent = () => {
    switch (view) {
      case 'SELLER_DASHBOARD': return <SellerAnalytics salesData={salesData} />;
      case 'SELLER_INVENTORY': return <SellerInventory products={products} onAddProduct={handleAddProduct} onUpdateProduct={handleUpdateProduct} onDeleteProduct={handleDeleteProduct} />;
      case 'SELLER_ANALYTICS': return <SellerAnalytics salesData={salesData} />;
      case 'SELLER_POS': return <SellerPOS onRecordSale={handleRecordSale} />;
      case 'SELLER_ORDERS': return <SellerOrders orders={orders} />;
      case 'SELLER_MARKETING': return <SellerMarketing products={products} />;
      case 'SELLER_COMMUNITY': return <SellerCommunity />;
      case 'SELLER_DELIVERY': return <SellerDelivery />;
      default: return <SellerAnalytics salesData={salesData} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      {showSetupModal && <ShopSetupModal onSave={handleStoreSetup} />}

      {/* Navbar */}
      <nav className="bg-white shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center cursor-pointer" onClick={() => setView(role === UserRole.SELLER ? 'SELLER_DASHBOARD' : 'HOME')}>
              <Store className="h-8 w-8 text-indigo-600 mr-2" />
              <div>
                <div className="font-bold text-xl tracking-tight text-gray-900 flex items-center gap-2">
                    GhostStore
                    {role === UserRole.SELLER && storeProfile && <span className="text-xs font-normal text-gray-500">| {storeProfile.name}</span>}
                </div>
                <span className="text-[10px] uppercase tracking-wider font-bold text-gray-400">Hyperlocal</span>
              </div>
            </div>
            
            {/* Desktop Menu */}
            <div className="hidden md:flex items-center space-x-6">
              {role === UserRole.CUSTOMER ? (
                <>
                  <button onClick={() => setView('HOME')} className={`${view === 'HOME' ? 'text-indigo-600' : 'text-gray-500'} font-medium`}>Discover</button>
                  <div className="relative cursor-pointer" onClick={() => setView('CART')}>
                    <ShoppingBag className={`h-6 w-6 ${view === 'CART' ? 'text-indigo-600' : 'text-gray-500'}`} />
                    {cart.length > 0 && (
                      <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                        {cart.length}
                      </span>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <button onClick={() => setView('SELLER_DASHBOARD')} className="text-gray-600 hover:text-indigo-600 text-sm font-medium">Overview</button>
                  <button onClick={() => setView('SELLER_INVENTORY')} className="text-gray-600 hover:text-indigo-600 text-sm font-medium">Inventory</button>
                  <button onClick={() => setView('SELLER_POS')} className="text-gray-600 hover:text-indigo-600 text-sm font-medium">POS</button>
                  <button onClick={() => setView('SELLER_MARKETING')} className="text-gray-600 hover:text-indigo-600 text-sm font-medium" title="Ads"><Zap className="h-4 w-4"/></button>
                  <button onClick={() => setView('SELLER_COMMUNITY')} className="text-gray-600 hover:text-indigo-600 text-sm font-medium" title="Community"><Users className="h-4 w-4"/></button>
                </>
              )}
              
              <div className="h-6 w-px bg-gray-200 mx-2"></div>
              
              <button 
                onClick={toggleRole}
                className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:bg-gray-50 px-3 py-2 rounded-lg transition-colors"
              >
                <LogOut className="h-4 w-4" />
                {role === UserRole.CUSTOMER ? 'Sell' : 'Buy'}
              </button>
            </div>

            {/* Mobile Menu Button */}
            <div className="flex items-center md:hidden">
              <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="text-gray-600">
                {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-t border-gray-100 pb-4 px-4 animate-fade-in">
             <div className="flex flex-col space-y-4 pt-4">
              {role === UserRole.CUSTOMER ? (
                  <>
                    <button onClick={() => {setView('HOME'); setMobileMenuOpen(false)}} className="flex items-center gap-3 text-lg text-gray-700"><Home className="h-5 w-5"/> Home</button>
                    <button onClick={() => {setView('CART'); setMobileMenuOpen(false)}} className="flex items-center gap-3 text-lg text-gray-700"><ShoppingBag className="h-5 w-5"/> Cart ({cart.length})</button>
                  </>
                ) : (
                  <>
                    <button onClick={() => {setView('SELLER_ANALYTICS'); setMobileMenuOpen(false)}} className="flex items-center gap-3 text-lg text-gray-700"><TrendingUp className="h-5 w-5"/> Analytics</button>
                    <button onClick={() => {setView('SELLER_INVENTORY'); setMobileMenuOpen(false)}} className="flex items-center gap-3 text-lg text-gray-700"><List className="h-5 w-5"/> Inventory</button>
                    <button onClick={() => {setView('SELLER_POS'); setMobileMenuOpen(false)}} className="flex items-center gap-3 text-lg text-gray-700"><Store className="h-5 w-5"/> POS</button>
                    <button onClick={() => {setView('SELLER_MARKETING'); setMobileMenuOpen(false)}} className="flex items-center gap-3 text-lg text-gray-700"><Zap className="h-5 w-5"/> Marketing</button>
                    <button onClick={() => {setView('SELLER_COMMUNITY'); setMobileMenuOpen(false)}} className="flex items-center gap-3 text-lg text-gray-700"><Users className="h-5 w-5"/> Community</button>
                    <button onClick={() => {setView('SELLER_DELIVERY'); setMobileMenuOpen(false)}} className="flex items-center gap-3 text-lg text-gray-700"><Truck className="h-5 w-5"/> Delivery</button>
                  </>
                )}
                <button onClick={toggleRole} className="text-indigo-600 font-bold pt-4 border-t border-gray-100">
                  Switch to {role === UserRole.CUSTOMER ? 'Seller' : 'Shopper'} Mode
                </button>
             </div>
          </div>
        )}
      </nav>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        {role === UserRole.CUSTOMER ? renderCustomerContent() : renderSellerContent()}
      </main>
    </div>
  );
}
