
import React, { useState, useEffect, useRef } from 'react';
import { Product, Order, SalesData, AdCampaign, DeliveryPartner, StoreProfile, ScannedProduct } from '../types';
import { generateProductDescription, analyzeSalesData, suggestPrice, parseInventoryFromText, analyzeShelfImage } from '../services/geminiService';
import { Plus, Trash2, Sparkles, TrendingUp, Package, DollarSign, RefreshCw, Printer, ShoppingBag, Camera, Zap, Users, Share2, Award, Bike, Upload, CheckCircle, AlertTriangle, X, Edit2 } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

// Helper to crop image based on bounding box
const cropImageFromCanvas = (base64Image: string, box: number[]): Promise<string> => {
    return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement('canvas');
            const [ymin, xmin, ymax, xmax] = box; // 0-1000 scale
            
            const width = img.width;
            const height = img.height;

            const startX = (xmin / 1000) * width;
            const startY = (ymin / 1000) * height;
            const cropW = ((xmax - xmin) / 1000) * width;
            const cropH = ((ymax - ymin) / 1000) * height;

            // Add some padding
            const padding = 10;
            const sX = Math.max(0, startX - padding);
            const sY = Math.max(0, startY - padding);
            const sW = Math.min(width, cropW + (padding * 2));
            const sH = Math.min(height, cropH + (padding * 2));

            canvas.width = sW;
            canvas.height = sH;
            const ctx = canvas.getContext('2d');
            if (ctx) {
                ctx.drawImage(img, sX, sY, sW, sH, 0, 0, sW, sH);
                resolve(canvas.toDataURL('image/jpeg'));
            } else {
                resolve(base64Image);
            }
        };
        img.src = base64Image;
    });
};

// --- Feature 1: 60-Second Shop Setup Modal ---
export const ShopSetupModal: React.FC<{ onSave: (profile: StoreProfile) => void }> = ({ onSave }) => {
    const [step, setStep] = useState(1);
    const [profile, setProfile] = useState<Partial<StoreProfile>>({
        name: '', category: 'Food', location: '', ownerName: ''
    });

    const handleNext = () => setStep(step + 1);

    const handleFinish = () => {
        onSave({
            ...profile as StoreProfile,
            id: 'store_' + Date.now(),
            isVerified: false,
            qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=ghoststore_${Date.now()}`,
            timings: '9 AM - 9 PM'
        });
    };

    return (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden">
                <div className="p-6 bg-indigo-600 text-white">
                    <h2 className="text-xl font-bold">🚀 Setup Shop in 60s</h2>
                    <p className="text-indigo-100 text-sm">Start selling locally today.</p>
                </div>
                <div className="p-6 space-y-4">
                    {step === 1 && (
                        <div className="space-y-4 animate-fade-in">
                            <label className="block text-sm font-medium text-gray-700">Shop Name</label>
                            <input className="w-full border p-2 rounded-lg" placeholder="e.g. Grandma's Cookies" value={profile.name} onChange={e => setProfile({...profile, name: e.target.value})} />
                            <label className="block text-sm font-medium text-gray-700">Category</label>
                            <select className="w-full border p-2 rounded-lg" value={profile.category} onChange={e => setProfile({...profile, category: e.target.value})}>
                                <option>Food</option>
                                <option>Handmade</option>
                                <option>Services</option>
                            </select>
                            <button onClick={handleNext} disabled={!profile.name} className="w-full bg-indigo-600 text-white py-2 rounded-lg mt-4 disabled:opacity-50">Next</button>
                        </div>
                    )}
                    {step === 2 && (
                        <div className="space-y-4 animate-fade-in">
                            <label className="block text-sm font-medium text-gray-700">Owner Name</label>
                            <input className="w-full border p-2 rounded-lg" placeholder="Your Name" value={profile.ownerName} onChange={e => setProfile({...profile, ownerName: e.target.value})} />
                            <label className="block text-sm font-medium text-gray-700">Location</label>
                            <input className="w-full border p-2 rounded-lg" placeholder="City, Area" value={profile.location} onChange={e => setProfile({...profile, location: e.target.value})} />
                            <button onClick={handleFinish} disabled={!profile.ownerName} className="w-full bg-green-600 text-white py-2 rounded-lg mt-4 disabled:opacity-50">Launch Shop 🚀</button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

// --- Feature 17: Community ---
export const SellerCommunity: React.FC = () => {
    const posts = [
        { id: 1, author: "Baker Joe", title: "How I doubled my cookie sales", content: "Offering free samples on weekends really helped!", likes: 24 },
        { id: 2, author: "Sara Crafts", title: "Best packaging for fragile items?", content: "Looking for eco-friendly options.", likes: 12 },
    ];

    return (
        <div className="p-6 max-w-3xl mx-auto">
            <div className="bg-gradient-to-r from-indigo-500 to-purple-600 p-6 rounded-2xl text-white mb-8">
                <h2 className="text-2xl font-bold mb-2">GhostStore Local Club 🤝</h2>
                <p>Connect with other sellers, share tips, and grow together.</p>
            </div>

            <div className="flex gap-4 mb-6 overflow-x-auto pb-2">
                {['All Topics', 'Growth Tips', 'Sourcing', 'Events'].map(t => (
                    <button key={t} className="px-4 py-1.5 bg-white border rounded-full text-sm font-medium text-gray-600 hover:bg-gray-50 whitespace-nowrap">{t}</button>
                ))}
            </div>

            <div className="space-y-4">
                {posts.map(post => (
                    <div key={post.id} className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                        <div className="flex justify-between items-start mb-2">
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-xs font-bold">{post.author[0]}</div>
                                <span className="font-medium text-gray-900">{post.author}</span>
                            </div>
                            <span className="text-xs text-gray-400">2h ago</span>
                        </div>
                        <h3 className="font-bold text-lg mb-1">{post.title}</h3>
                        <p className="text-gray-600 mb-4">{post.content}</p>
                        <div className="flex items-center gap-4 text-gray-500 text-sm">
                            <button className="flex items-center gap-1 hover:text-indigo-600"><Award className="h-4 w-4" /> {post.likes} Helpful</button>
                            <button className="flex items-center gap-1 hover:text-indigo-600">Reply</button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

// --- Feature 13: Marketing / Ad Booster ---
export const SellerMarketing: React.FC<{ products: Product[] }> = ({ products }) => {
    const [budget, setBudget] = useState(10);
    const [selectedProduct, setSelectedProduct] = useState(products[0]?.id || '');

    return (
        <div className="p-6 max-w-3xl mx-auto">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Local Ad Booster 🚀</h2>
            
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-8">
                <h3 className="font-bold text-lg mb-4">Create New Campaign</h3>
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Select Product to Boost</label>
                        <select className="w-full border p-2 rounded-lg" value={selectedProduct} onChange={e => setSelectedProduct(e.target.value)}>
                            {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </select>
                    </div>
                    
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Daily Budget (₹)</label>
                        <input type="range" min="10" max="500" value={budget} onChange={e => setBudget(Number(e.target.value))} className="w-full accent-indigo-600" />
                        <div className="flex justify-between text-sm text-gray-600 mt-1">
                            <span>₹10</span>
                            <span className="font-bold text-indigo-600">₹{budget}/day</span>
                            <span>₹500</span>
                        </div>
                    </div>

                    <div className="bg-indigo-50 p-4 rounded-lg flex items-start gap-3">
                        <Zap className="text-indigo-600 h-5 w-5 mt-0.5" />
                        <div>
                            <p className="font-bold text-indigo-900">Estimated Reach</p>
                            <p className="text-indigo-700 text-sm">~{budget * 40} local customers within 2km</p>
                        </div>
                    </div>

                    <button className="w-full bg-indigo-600 text-white py-3 rounded-xl font-bold hover:bg-indigo-700">
                        Launch Campaign (Pay ₹{budget})
                    </button>
                </div>
            </div>

            <h3 className="font-bold text-gray-700 mb-3">Active Campaigns</h3>
            <div className="bg-white rounded-xl border border-gray-200 p-4 flex items-center justify-between opacity-60">
                <span>No active campaigns. Start boosting!</span>
            </div>
        </div>
    );
};

// --- Feature 8: Delivery Marketplace ---
export const SellerDelivery: React.FC = () => {
    const partners: DeliveryPartner[] = [
        { id: 'd1', name: 'Fast Eddie', ratePerKm: 10, rating: 4.8, available: true },
        { id: 'd2', name: 'Local Logistics Co', ratePerKm: 12, rating: 4.5, available: true },
    ];

    return (
        <div className="p-6 max-w-3xl mx-auto">
             <h2 className="text-2xl font-bold text-gray-800 mb-6">Delivery Partners 🛵</h2>
             <div className="grid gap-4">
                 {partners.map(p => (
                     <div key={p.id} className="bg-white p-4 rounded-xl border border-gray-200 flex justify-between items-center">
                         <div className="flex items-center gap-4">
                             <div className="bg-green-100 p-3 rounded-full text-green-700">
                                 <Bike className="h-6 w-6" />
                             </div>
                             <div>
                                 <h3 className="font-bold text-gray-900">{p.name}</h3>
                                 <div className="flex items-center gap-2 text-sm text-gray-500">
                                     <span className="flex items-center text-yellow-500"><Award className="h-3 w-3 mr-1" /> {p.rating}</span>
                                     <span>• ₹{p.ratePerKm}/km</span>
                                 </div>
                             </div>
                         </div>
                         <button className="bg-gray-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-800">
                             Assign to Orders
                         </button>
                     </div>
                 ))}
             </div>
        </div>
    );
};

// --- Enhanced Inventory Component with Multi-Scan ---
interface SellerInventoryProps {
  products: Product[];
  onAddProduct: (p: Product) => void;
  onUpdateProduct: (id: string, updates: Partial<Product>) => void;
  onDeleteProduct: (id: string) => void;
}

export const SellerInventory: React.FC<SellerInventoryProps> = ({ products, onAddProduct, onUpdateProduct, onDeleteProduct }) => {
  const [viewState, setViewState] = useState<'LIST' | 'SCANNING' | 'REVIEW_SCAN' | 'MANUAL_ADD'>('LIST');
  
  // Manual Add State
  const [newProduct, setNewProduct] = useState<Partial<Product>>({
    name: '', price: 0, category: 'Food', stock: 10, description: '', isPreOrder: false, image: ''
  });
  
  // Scan State
  const [isGenerating, setIsGenerating] = useState(false);
  const [scannedItems, setScannedItems] = useState<ScannedProduct[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [mainScanImage, setMainScanImage] = useState<string>('');

  // Manual Add Logic
  const handleManualSubmit = () => {
      if (newProduct.name && newProduct.price) {
          onAddProduct({
              id: Date.now().toString(),
              image: newProduct.image || `https://picsum.photos/300/300?random=${Date.now()}`,
              rating: 0, reviews: 0, sellerId: 'current-seller', distance: 0,
              name: newProduct.name, description: newProduct.description || '',
              price: Number(newProduct.price), category: newProduct.category || 'General',
              stock: Number(newProduct.stock), isPreOrder: newProduct.isPreOrder || false
          });
          setViewState('LIST');
          setNewProduct({ name: '', price: 0, category: 'Food', stock: 10, description: '', isPreOrder: false, image: '' });
      }
  };

  // Scan Logic
  const handleShelfScan = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = async () => {
        const base64String = reader.result as string;
        setMainScanImage(base64String);
        setViewState('SCANNING');
        setIsGenerating(true);

        const base64Data = base64String.split(',')[1];
        const items = await analyzeShelfImage(base64Data, file.type);
        
        // Process items: Crop images & Check duplicates
        const processedItems: ScannedProduct[] = [];
        for (const item of items) {
            // Duplicate Check (Fuzzy Name)
            const duplicate = products.find(p => p.name.toLowerCase().includes(item.name.toLowerCase()) || item.name.toLowerCase().includes(p.name.toLowerCase()));
            
            // Crop Image
            let crop = base64String;
            if (item.boundingBox) {
                crop = await cropImageFromCanvas(base64String, item.boundingBox);
            }

            processedItems.push({
                tempId: Math.random().toString(36).substr(2, 9),
                name: item.name,
                description: item.description,
                price: item.price || 0,
                category: item.category || 'General',
                stock: item.stock || 1,
                tags: item.tags || [],
                boundingBox: item.boundingBox,
                cropImage: crop,
                isDuplicate: !!duplicate,
                duplicateOfId: duplicate?.id,
                selectedAction: duplicate ? 'MERGE_STOCK' : 'ADD_NEW'
            });
        }

        setScannedItems(processedItems);
        setIsGenerating(false);
        setViewState('REVIEW_SCAN');
    };
    reader.readAsDataURL(file);
  };

  const handleBulkImport = () => {
      let addedCount = 0;
      let updatedCount = 0;

      scannedItems.forEach(item => {
          if (item.selectedAction === 'IGNORE') return;

          if (item.selectedAction === 'MERGE_STOCK' && item.duplicateOfId) {
              const existing = products.find(p => p.id === item.duplicateOfId);
              if (existing) {
                  onUpdateProduct(existing.id, { stock: existing.stock + item.stock });
                  updatedCount++;
              }
          } else {
              // ADD_NEW
              onAddProduct({
                  id: 'scan_' + Date.now() + Math.random(),
                  name: item.name,
                  description: item.description || '',
                  price: item.price,
                  category: item.category,
                  stock: item.stock,
                  image: item.cropImage || mainScanImage,
                  rating: 0, reviews: 0, sellerId: 'current', distance: 0, isPreOrder: false
              });
              addedCount++;
          }
      });

      alert(`Import Complete!\n${addedCount} New Products Added\n${updatedCount} Existing Products Updated`);
      setScannedItems([]);
      setViewState('LIST');
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">
            {viewState === 'LIST' && 'Inventory Management'}
            {viewState === 'SCANNING' && 'Analyzing Shelf...'}
            {viewState === 'REVIEW_SCAN' && 'Review Detected Products'}
            {viewState === 'MANUAL_ADD' && 'Add Product'}
        </h2>
        {viewState === 'LIST' && (
            <div className="flex gap-2">
                <button onClick={() => fileInputRef.current?.click()} className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-indigo-700 shadow-md">
                    <Camera className="h-4 w-4" /> Scan Shelf / Multi-Add
                </button>
                <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleShelfScan} />
                
                <button onClick={() => setViewState('MANUAL_ADD')} className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-gray-50">
                    <Plus className="h-4 w-4" /> Manual Add
                </button>
            </div>
        )}
      </div>

      {/* Loading State */}
      {viewState === 'SCANNING' && (
          <div className="bg-white p-12 rounded-2xl text-center shadow-lg border border-gray-100">
              <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-indigo-600 mx-auto mb-6"></div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">AI is Scanning Your Shelf</h3>
              <p className="text-gray-500">Detecting products, identifying brands, checking for duplicates...</p>
          </div>
      )}

      {/* Review Scan Grid */}
      {viewState === 'REVIEW_SCAN' && (
          <div className="animate-fade-in pb-20">
             <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-xl mb-6 flex items-center gap-3">
                 <Sparkles className="text-indigo-600 h-5 w-5" />
                 <p className="text-indigo-800 font-medium">Found {scannedItems.length} items. Review details below before adding to inventory.</p>
             </div>
             
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                 {scannedItems.map((item, idx) => (
                     <div key={item.tempId} className={`bg-white rounded-xl shadow-sm border-2 overflow-hidden relative transition-all ${item.selectedAction === 'IGNORE' ? 'opacity-50 border-gray-200' : 'border-transparent hover:border-indigo-300 ring-1 ring-gray-100'}`}>
                         {/* Image Preview */}
                         <div className="h-40 bg-gray-100 relative">
                             <img src={item.cropImage} alt={item.name} className="w-full h-full object-cover" />
                             {item.isDuplicate && (
                                 <div className="absolute top-2 right-2 bg-yellow-100 text-yellow-800 text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1 shadow-sm border border-yellow-200">
                                     <AlertTriangle className="h-3 w-3" /> Duplicate Found
                                 </div>
                             )}
                         </div>
                         
                         {/* Editable Fields */}
                         <div className="p-4 space-y-3">
                             <div>
                                 <label className="text-xs text-gray-400 font-bold uppercase">Product Name</label>
                                 <input 
                                    value={item.name} 
                                    onChange={e => {
                                        const copy = [...scannedItems];
                                        copy[idx].name = e.target.value;
                                        setScannedItems(copy);
                                    }}
                                    className="w-full font-bold text-gray-800 border-b border-gray-200 focus:border-indigo-600 focus:outline-none pb-1" 
                                 />
                             </div>
                             <div className="flex gap-3">
                                 <div className="flex-1">
                                     <label className="text-xs text-gray-400 font-bold uppercase">Price ($)</label>
                                     <input 
                                        type="number" 
                                        value={item.price} 
                                        onChange={e => {
                                            const copy = [...scannedItems];
                                            copy[idx].price = parseFloat(e.target.value);
                                            setScannedItems(copy);
                                        }}
                                        className="w-full text-gray-800 border-b border-gray-200 focus:border-indigo-600 focus:outline-none pb-1" 
                                     />
                                 </div>
                                 <div className="flex-1">
                                     <label className="text-xs text-gray-400 font-bold uppercase">Stock</label>
                                     <input 
                                        type="number" 
                                        value={item.stock} 
                                        onChange={e => {
                                            const copy = [...scannedItems];
                                            copy[idx].stock = parseFloat(e.target.value);
                                            setScannedItems(copy);
                                        }}
                                        className="w-full text-gray-800 border-b border-gray-200 focus:border-indigo-600 focus:outline-none pb-1" 
                                     />
                                 </div>
                             </div>
                             
                             {/* Action Selector */}
                             <div className="pt-2 border-t border-gray-100">
                                 <label className="text-xs text-gray-400 font-bold uppercase block mb-2">Action</label>
                                 <div className="flex gap-2 text-sm">
                                    {item.isDuplicate ? (
                                        <>
                                            <button 
                                                onClick={() => {
                                                    const copy = [...scannedItems];
                                                    copy[idx].selectedAction = 'MERGE_STOCK';
                                                    setScannedItems(copy);
                                                }}
                                                className={`flex-1 py-1.5 px-2 rounded border ${item.selectedAction === 'MERGE_STOCK' ? 'bg-yellow-100 border-yellow-300 text-yellow-800 font-bold' : 'border-gray-200 text-gray-500'}`}
                                            >Merge</button>
                                            <button 
                                                onClick={() => {
                                                    const copy = [...scannedItems];
                                                    copy[idx].selectedAction = 'ADD_NEW';
                                                    setScannedItems(copy);
                                                }}
                                                className={`flex-1 py-1.5 px-2 rounded border ${item.selectedAction === 'ADD_NEW' ? 'bg-indigo-100 border-indigo-300 text-indigo-800 font-bold' : 'border-gray-200 text-gray-500'}`}
                                            >Add New</button>
                                        </>
                                    ) : (
                                        <button className="flex-1 py-1.5 rounded bg-green-100 text-green-800 font-bold text-center">New Item</button>
                                    )}
                                    <button 
                                        onClick={() => {
                                            const copy = [...scannedItems];
                                            copy[idx].selectedAction = item.selectedAction === 'IGNORE' ? (item.isDuplicate ? 'MERGE_STOCK' : 'ADD_NEW') : 'IGNORE';
                                            setScannedItems(copy);
                                        }}
                                        className={`px-3 rounded border flex items-center justify-center ${item.selectedAction === 'IGNORE' ? 'bg-red-100 border-red-300 text-red-800' : 'border-gray-200 text-gray-400 hover:text-red-500'}`}
                                        title="Ignore/Remove"
                                    >
                                        <X className="h-4 w-4" />
                                    </button>
                                 </div>
                             </div>
                         </div>
                     </div>
                 ))}
             </div>

             {/* Bulk Action Bar */}
             <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 flex justify-end gap-4 z-30 shadow-lg">
                 <button onClick={() => setViewState('LIST')} className="px-6 py-3 text-gray-600 font-bold hover:bg-gray-100 rounded-xl">Cancel</button>
                 <button onClick={handleBulkImport} className="px-8 py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 shadow-lg flex items-center gap-2">
                     <CheckCircle className="h-5 w-5" /> Confirm Import
                 </button>
             </div>
          </div>
      )}

      {/* Manual Add Form */}
      {viewState === 'MANUAL_ADD' && (
        <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100 mb-8 animate-fade-in">
          <h3 className="font-bold text-lg mb-4">New Product Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
                <label className="text-xs font-bold text-gray-500 uppercase">Product Name</label>
                <input className="border p-2 rounded w-full" value={newProduct.name} onChange={e => setNewProduct({...newProduct, name: e.target.value})} />
            </div>
            <div>
                <label className="text-xs font-bold text-gray-500 uppercase">Category</label>
                <select className="border p-2 rounded w-full" value={newProduct.category} onChange={e => setNewProduct({...newProduct, category: e.target.value})}>
                    <option>Food</option><option>Fashion</option><option>Electronics</option><option>Handmade</option><option>Home</option><option>General</option>
                </select>
            </div>
            <div>
                <label className="text-xs font-bold text-gray-500 uppercase">Price</label>
                <input type="number" className="border p-2 rounded w-full" value={newProduct.price} onChange={e => setNewProduct({...newProduct, price: Number(e.target.value)})} />
            </div>
            <div>
                <label className="text-xs font-bold text-gray-500 uppercase">Stock</label>
                <input type="number" className="border p-2 rounded w-full" value={newProduct.stock} onChange={e => setNewProduct({...newProduct, stock: Number(e.target.value)})} />
            </div>
          </div>
          <div className="flex gap-2 justify-end">
            <button onClick={() => setViewState('LIST')} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded">Cancel</button>
            <button onClick={handleManualSubmit} className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700">Save Product</button>
          </div>
        </div>
      )}

      {/* List View */}
      {viewState === 'LIST' && (
          <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-200">
            <table className="w-full text-left">
            <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                <th className="p-4 font-medium text-gray-600">Product</th>
                <th className="p-4 font-medium text-gray-600">Category</th>
                <th className="p-4 font-medium text-gray-600">Price</th>
                <th className="p-4 font-medium text-gray-600">Stock</th>
                <th className="p-4 font-medium text-gray-600">Action</th>
                </tr>
            </thead>
            <tbody>
                {products.map(p => (
                <tr key={p.id} className="border-b border-gray-100 last:border-0 hover:bg-gray-50">
                    <td className="p-4 flex items-center gap-3">
                    <img src={p.image} alt="" className="w-10 h-10 rounded bg-gray-200 object-cover" />
                    <div>
                        <span className="font-medium block">{p.name}</span>
                        {p.isPreOrder && <span className="text-xs text-purple-600 font-bold">Pre-Order</span>}
                    </div>
                    </td>
                    <td className="p-4 text-gray-500">{p.category}</td>
                    <td className="p-4 font-bold">${p.price}</td>
                    <td className={`p-4 ${p.stock < 5 ? 'text-red-500 font-bold' : 'text-gray-600'}`}>{p.stock}</td>
                    <td className="p-4">
                    <button onClick={() => onDeleteProduct(p.id)} className="text-red-400 hover:text-red-600">
                        <Trash2 className="h-5 w-5" />
                    </button>
                    </td>
                </tr>
                ))}
            </tbody>
            </table>
        </div>
      )}
    </div>
  );
};

// --- Analytics Component (Updated with Feature 9 Snapshot) ---
export const SellerAnalytics: React.FC<{ salesData: SalesData[] }> = ({ salesData }) => {
  const [insight, setInsight] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const totalOnline = salesData.reduce((acc, cur) => acc + cur.online, 0);
  const totalOffline = salesData.reduce((acc, cur) => acc + cur.offline, 0);

  // Feature 9: Daily Sales Snapshot text
  const snapshot = `📅 Daily Snapshot: Yesterday you sold $${salesData[salesData.length-1].online + salesData[salesData.length-1].offline}. Most popular item: Artisan Cookies.`;

  const handleAnalyze = async () => {
    setLoading(true);
    const result = await analyzeSalesData(salesData);
    setInsight(result);
    setLoading(false);
  };

  return (
    <div className="p-6">
      <div className="bg-gray-900 text-white p-4 rounded-xl mb-6 flex justify-between items-center shadow-lg">
          <div>
              <h3 className="font-bold text-lg mb-1">Daily Snapshot</h3>
              <p className="text-gray-300 text-sm">{snapshot}</p>
          </div>
          <div className="bg-gray-800 p-2 rounded-lg">
              <TrendingUp className="text-green-400 h-6 w-6" />
          </div>
      </div>

      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Business Analytics</h2>
        <button 
          onClick={handleAnalyze}
          disabled={loading}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-indigo-700 disabled:opacity-70"
        >
          <Sparkles className="h-4 w-4" /> {loading ? 'Analyzing...' : 'Get AI Insights'}
        </button>
      </div>

      {insight && (
        <div className="bg-indigo-50 p-6 rounded-xl border border-indigo-100 mb-8 animate-fade-in">
          <h3 className="font-bold text-indigo-900 mb-2 flex items-center gap-2">
             GhostStore AI Analyst
          </h3>
          <div className="text-indigo-800 whitespace-pre-line leading-relaxed">{insight}</div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <p className="text-gray-500 text-sm mb-1">Total Revenue</p>
          <p className="text-3xl font-bold text-gray-900">${totalOnline + totalOffline}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <p className="text-gray-500 text-sm mb-1">Online Sales</p>
          <p className="text-3xl font-bold text-green-600">${totalOnline}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <p className="text-gray-500 text-sm mb-1">Offline (POS) Sales</p>
          <p className="text-3xl font-bold text-blue-600">${totalOffline}</p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 h-80 mb-8">
        <h3 className="font-bold text-gray-700 mb-4">Weekly Sales Trend</h3>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={salesData}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
            <XAxis dataKey="date" stroke="#9ca3af" />
            <YAxis stroke="#9ca3af" />
            <Tooltip contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
            <Line type="monotone" dataKey="online" stroke="#4f46e5" strokeWidth={3} dot={{r: 4}} name="Online" />
            <Line type="monotone" dataKey="offline" stroke="#2563eb" strokeWidth={3} dot={{r: 4}} name="Offline" />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

// --- POS Component (Updated with Feature 7 Slip Generator) ---
export const SellerPOS: React.FC<{ onRecordSale: (amount: number) => void }> = ({ onRecordSale }) => {
  const [amount, setAmount] = useState('');
  const [recent, setRecent] = useState<{amount: number, id: string}[]>([]);

  const handleSale = () => {
    const val = parseFloat(amount);
    if (val > 0) {
      onRecordSale(val);
      setRecent([{amount: val, id: Date.now().toString()}, ...recent].slice(0, 5));
      setAmount('');
    }
  };

  // Feature 7: Offline Slip
  const handleShareSlip = (txId: string, amt: number) => {
      const slipText = `GhostStore Receipt\nTxID: ${txId}\nAmount: $${amt.toFixed(2)}\nThank you for shopping local!`;
      // In a real app, this would trigger the Web Share API
      alert(`Shared via WhatsApp:\n\n${slipText}`);
  };

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Offline Sales (POS)</h2>
      <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-200 text-center">
        <p className="text-gray-500 mb-4">Enter Total Sale Amount</p>
        <div className="flex justify-center items-center gap-2 mb-6">
            <span className="text-4xl text-gray-400">$</span>
            <input 
                type="number" 
                className="text-5xl font-bold text-gray-900 w-48 text-center border-b-2 border-gray-200 focus:border-indigo-600 focus:outline-none"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                placeholder="0.00"
            />
        </div>
        <button 
            onClick={handleSale}
            className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-indigo-700 flex justify-center items-center gap-2"
        >
            <DollarSign /> Record Cash Sale
        </button>
      </div>
      
      <div className="mt-8">
          <h3 className="font-bold text-gray-700 mb-3">Recent Offline Transactions</h3>
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              {recent.map((tx, i) => (
                  <div key={i} className="p-4 border-b last:border-0 flex justify-between items-center">
                      <div>
                        <span className="text-gray-500 block">Walk-in Customer</span>
                        <span className="text-xs text-gray-400">#{tx.id.slice(-4)}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-bold text-green-600">+${tx.amount.toFixed(2)}</span>
                        <button onClick={() => handleShareSlip(tx.id, tx.amount)} className="p-2 bg-gray-100 rounded hover:bg-gray-200 text-gray-600">
                            <Share2 className="h-4 w-4" />
                        </button>
                      </div>
                  </div>
              ))}
              {recent.length === 0 && <div className="p-4 text-center text-gray-400">No sales recorded yet today.</div>}
          </div>
      </div>
    </div>
  );
};

// --- Orders Component ---
export const SellerOrders: React.FC<{ orders: Order[] }> = ({ orders }) => {
  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Order Management</h2>
      <div className="grid gap-4">
        {orders.map(order => (
          <div key={order.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex flex-col md:flex-row justify-between items-start md:items-center">
             <div>
               <div className="flex items-center gap-3 mb-2">
                 <span className="font-bold text-lg">#{order.id}</span>
                 <span className={`px-2 py-1 text-xs rounded-full font-medium ${
                   order.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                   order.status === 'CONFIRMED' ? 'bg-blue-100 text-blue-800' :
                   'bg-green-100 text-green-800'
                 }`}>
                   {order.status}
                 </span>
                 <span className="text-gray-500 text-sm">{order.date}</span>
               </div>
               <p className="text-gray-600">{order.customerName} • {order.items.length} items</p>
             </div>
             
             <div className="mt-4 md:mt-0 flex items-center gap-4">
                <div className="text-right mr-4">
                  <p className="font-bold text-xl">${order.total.toFixed(2)}</p>
                  <p className="text-xs text-gray-400 uppercase">{order.type}</p>
                </div>
                <div className="flex gap-2">
                    <button className="p-2 hover:bg-gray-100 rounded-lg text-gray-600" title="Print Invoice">
                        <Printer className="h-5 w-5" />
                    </button>
                    {order.status === 'PENDING' && (
                      <>
                        <button className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">Accept</button>
                        <button className="px-4 py-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200">Reject</button>
                      </>
                    )}
                </div>
             </div>
          </div>
        ))}
      </div>
    </div>
  );
}
