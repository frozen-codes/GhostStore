import React, { useState, useRef } from 'react';
import { Product, CartItem } from '../types';
import { ShoppingCart, Star, MapPin, Truck, Search, MessageCircle, X, Footprints, Calendar, ShieldCheck, Camera, ExternalLink, ArrowRight, TrendingUp } from 'lucide-react';
import { chatWithSupport, analyzeImageForBuyer } from '../services/geminiService';

interface CustomerHomeProps {
  products: Product[];
  onProductClick: (p: Product) => void;
  onAddToCart: (p: Product) => void;
}

export const CustomerHome: React.FC<CustomerHomeProps> = ({ products, onProductClick, onAddToCart }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [walkingDistanceOnly, setWalkingDistanceOnly] = useState(false); // Feature 6
  
  // Buyer Scan Features
  const [showScanner, setShowScanner] = useState(false);
  const [scanResult, setScanResult] = useState<any>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredProducts = products.filter(p => 
    (selectedCategory === 'All' || p.category === selectedCategory) &&
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
    (!walkingDistanceOnly || p.distance <= 1.0)
  );

  // Feature 16: Seasonal Recommendations (Mocked logic)
  const seasonalProducts = products.filter(p => p.category === 'Food' || p.category === 'Handmade').slice(0, 2);

  // Handle Buyer Scan
  const handleScan = async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      setIsAnalyzing(true);
      const reader = new FileReader();
      reader.onloadend = async () => {
          const base64String = reader.result as string;
          const base64Data = base64String.split(',')[1];
          const result = await analyzeImageForBuyer(base64Data, file.type);
          setScanResult(result);
          setIsAnalyzing(false);
      };
      reader.readAsDataURL(file);
  };

  // Check if scanned product is in local store
  const matchedLocalProduct = scanResult ? products.find(p => p.name.toLowerCase().includes(scanResult.productName?.toLowerCase().split(' ')[0])) : null;

  return (
    <div className="p-4 max-w-7xl mx-auto pb-20">
      
      {/* Buyer Scanner Modal */}
      {showScanner && (
          <div className="fixed inset-0 bg-black/80 z-50 flex flex-col items-center justify-center p-4">
              <div className="w-full max-w-md bg-white rounded-2xl overflow-hidden relative">
                  <button onClick={() => { setShowScanner(false); setScanResult(null); }} className="absolute top-4 right-4 bg-gray-100 rounded-full p-1 text-gray-600 hover:bg-gray-200 z-10"><X className="h-5 w-5"/></button>
                  
                  {!scanResult ? (
                      <div className="p-8 text-center">
                           <div className="mb-6 relative inline-block">
                               <div className="absolute inset-0 bg-indigo-200 blur-xl rounded-full opacity-50"></div>
                               <Camera className="h-16 w-16 text-indigo-600 relative z-10 mx-auto" />
                           </div>
                           <h3 className="text-2xl font-bold text-gray-900 mb-2">Smart Shopping Assistant</h3>
                           <p className="text-gray-500 mb-8">Snap a photo of any item to check local prices, compare with online giants, and find availability nearby.</p>
                           
                           <input 
                            type="file" 
                            accept="image/*"
                            capture="environment"
                            ref={fileInputRef} 
                            className="hidden"
                            onChange={handleScan}
                           />

                           {isAnalyzing ? (
                               <div className="flex flex-col items-center">
                                   <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mb-2"></div>
                                   <span className="text-indigo-600 font-bold">Analyzing product...</span>
                               </div>
                           ) : (
                               <button onClick={() => fileInputRef.current?.click()} className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-transform hover:scale-[1.02]">
                                   Open Camera / Upload
                               </button>
                           )}
                      </div>
                  ) : (
                      <div className="max-h-[80vh] overflow-y-auto">
                           <div className="p-6 bg-indigo-600 text-white">
                               <h3 className="text-2xl font-bold leading-tight mb-1">{scanResult.productName}</h3>
                               <p className="text-indigo-100 opacity-90">{scanResult.description}</p>
                           </div>
                           
                           <div className="p-6 space-y-6">
                               {/* Local Match Section */}
                               <div>
                                   <h4 className="text-xs font-bold text-gray-500 uppercase mb-2 flex items-center gap-1"><MapPin className="h-3 w-3"/> Local Availability</h4>
                                   {matchedLocalProduct ? (
                                       <div className="bg-green-50 border border-green-200 p-4 rounded-xl flex items-center justify-between">
                                            <div>
                                                <p className="font-bold text-green-800 text-lg">In Stock Nearby!</p>
                                                <p className="text-green-700 text-sm">Available at GhostStore</p>
                                                <p className="font-bold text-gray-900 mt-1">${matchedLocalProduct.price}</p>
                                            </div>
                                            <button onClick={() => { onAddToCart(matchedLocalProduct); setShowScanner(false); }} className="bg-green-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-green-700 shadow-sm">
                                                Buy Now
                                            </button>
                                       </div>
                                   ) : (
                                       <div className="bg-gray-100 p-4 rounded-xl text-gray-500 text-sm text-center">
                                           No exact match in local stores right now.
                                       </div>
                                   )}
                               </div>

                               {/* Price Comparison */}
                               <div>
                                   <h4 className="text-xs font-bold text-gray-500 uppercase mb-2 flex items-center gap-1"><TrendingUp className="h-3 w-3"/> Price Comparison</h4>
                                   <div className="bg-white border border-gray-200 rounded-xl divide-y divide-gray-100">
                                       {scanResult.competitors?.map((comp: any, i: number) => (
                                           <div key={i} className="flex justify-between p-3">
                                               <span className="text-gray-600 font-medium">{comp.name}</span>
                                               <span className="font-bold text-gray-900">${comp.price}</span>
                                           </div>
                                       ))}
                                       <div className="p-3 bg-gray-50 text-xs text-center text-gray-400">
                                           Estimated market prices
                                       </div>
                                   </div>
                               </div>

                               <button onClick={() => setScanResult(null)} className="w-full py-3 text-gray-600 font-medium hover:bg-gray-50 rounded-lg">
                                   Scan Another Item
                               </button>
                           </div>
                      </div>
                  )}
              </div>
          </div>
      )}

      {/* Hero / Search */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-6 text-white mb-8 shadow-lg">
        <div className="flex justify-between items-start">
            <div>
                <h1 className="text-3xl font-bold mb-2">Discover Local Gems 👻</h1>
                <p className="mb-6 opacity-90">Fast delivery from stores near you.</p>
            </div>
            <div className="hidden md:block bg-white/20 backdrop-blur-sm p-2 rounded-lg">
                <div className="text-xs font-bold uppercase opacity-75">Current Season</div>
                <div className="font-bold text-lg flex items-center gap-1"><Calendar className="h-4 w-4"/> Festive Season</div>
            </div>
        </div>
        
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 text-gray-400 h-5 w-5" />
            <input 
              type="text" 
              placeholder="Search for cookies, crafts, services..." 
              className="w-full pl-10 p-3 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-300 shadow-inner"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button 
            onClick={() => setShowScanner(true)}
            className="bg-white/20 backdrop-blur-md border border-white/30 text-white p-3 rounded-lg hover:bg-white/30 transition-colors"
            title="Scan Product"
          >
              <Camera className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Feature 16: Seasonal Section */}
      {searchTerm === '' && selectedCategory === 'All' && (
          <div className="mb-8">
              <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <Calendar className="text-orange-500 h-5 w-5" />
                  Festive Picks Near You
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {seasonalProducts.map(p => (
                      <div key={`season-${p.id}`} onClick={() => onProductClick(p)} className="bg-orange-50 border border-orange-100 rounded-xl p-4 flex items-center gap-4 cursor-pointer hover:shadow-md transition-all">
                          <img src={p.image} alt={p.name} className="w-20 h-20 rounded-lg object-cover" />
                          <div>
                              <h3 className="font-bold text-gray-900">{p.name}</h3>
                              <p className="text-sm text-gray-600 line-clamp-1">{p.description}</p>
                              <div className="mt-2 text-orange-600 text-xs font-bold uppercase bg-orange-100 inline-block px-2 py-1 rounded">Trending Now</div>
                          </div>
                      </div>
                  ))}
              </div>
          </div>
      )}

      {/* Filters & Categories */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        {/* Feature 6: Walking Distance Filter */}
        <button 
            onClick={() => setWalkingDistanceOnly(!walkingDistanceOnly)}
            className={`flex items-center gap-2 px-4 py-2 rounded-full border transition-all ${walkingDistanceOnly ? 'bg-green-100 border-green-200 text-green-800 font-bold' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'}`}
        >
            <Footprints className="h-4 w-4" />
            Walking Distance (&lt; 1km)
        </button>

        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide flex-1">
            {['All', 'Food', 'Fashion', 'Electronics', 'Handmade', 'Home'].map(cat => (
            <button 
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full whitespace-nowrap transition-colors ${
                selectedCategory === cat 
                ? 'bg-indigo-600 text-white' 
                : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                }`}
            >
                {cat}
            </button>
            ))}
        </div>
      </div>

      {/* Product Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {filteredProducts.map(product => (
          <div key={product.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow flex flex-col h-full group">
            <div 
              className="h-48 bg-gray-200 relative cursor-pointer overflow-hidden"
              onClick={() => onProductClick(product)}
            >
              <img src={product.image} alt={product.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
              <div className="absolute top-2 right-2 flex flex-col gap-2 items-end">
                 {product.stock < 5 && (
                     <span className="bg-red-50 text-red-600 px-2 py-1 rounded-md text-xs font-bold shadow-sm border border-red-100">Low Stock</span>
                 )}
                 {/* Feature 12: Pre-Order Mode */}
                 {product.isPreOrder && (
                     <span className="bg-purple-50 text-purple-600 px-2 py-1 rounded-md text-xs font-bold shadow-sm border border-purple-100">Pre-Order</span>
                 )}
              </div>
              {/* Feature 5: Hyperlocal Distance */}
              <span className="absolute bottom-2 left-2 bg-black/60 backdrop-blur-sm text-white px-2 py-1 rounded-md text-xs flex items-center gap-1">
                  <MapPin className="h-3 w-3" /> {product.distance.toFixed(1)} km
              </span>
            </div>
            <div className="p-4 flex-1 flex flex-col">
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-bold text-lg text-gray-800 cursor-pointer hover:text-indigo-600 line-clamp-1" onClick={() => onProductClick(product)}>{product.name}</h3>
                <div className="flex items-center text-yellow-500 text-sm">
                  <Star className="h-4 w-4 fill-current" />
                  <span className="ml-1 text-gray-600 font-medium">{product.rating}</span>
                </div>
              </div>
              
              <p className="text-sm text-gray-500 line-clamp-2 mb-3 flex-1">{product.description}</p>
              
              {/* Feature 15: Verified Seller Badge */}
              <div className="mb-3 flex items-center gap-1 text-xs text-blue-600 bg-blue-50 w-fit px-2 py-0.5 rounded-full">
                  <ShieldCheck className="h-3 w-3" /> Verified Local Seller
              </div>

              <div className="flex items-center justify-between mt-auto pt-4 border-t border-gray-50">
                <span className="text-xl font-bold text-gray-900">${product.price}</span>
                <button 
                  onClick={() => onAddToCart(product)}
                  className="bg-indigo-50 text-indigo-700 p-2 rounded-full hover:bg-indigo-100 transition-colors"
                  aria-label="Add to cart"
                >
                  <ShoppingCart className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

interface ProductDetailProps {
  product: Product;
  onBack: () => void;
  onAddToCart: (p: Product) => void;
}

export const ProductDetail: React.FC<ProductDetailProps> = ({ product, onBack, onAddToCart }) => {
  const [chatOpen, setChatOpen] = useState(false);
  const [messages, setMessages] = useState<{sender: 'user'|'ai', text: string}[]>([
    {sender: 'ai', text: `Hi! I can answer questions about the ${product.name}.`}
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMsg = input;
    setMessages(prev => [...prev, {sender: 'user', text: userMsg}]);
    setInput('');
    setLoading(true);

    const context = `Product: ${product.name}, Price: $${product.price}, Desc: ${product.description}, Seller Rating: ${product.rating}, Is PreOrder: ${product.isPreOrder}`;
    const reply = await chatWithSupport(userMsg, context);
    
    setMessages(prev => [...prev, {sender: 'ai', text: reply}]);
    setLoading(false);
  };

  return (
    <div className="bg-white min-h-screen p-4">
      <button onClick={onBack} className="mb-4 text-gray-500 hover:text-gray-900 flex items-center">
        ← Back to browsing
      </button>
      
      <div className="grid md:grid-cols-2 gap-8 max-w-6xl mx-auto">
        <div className="rounded-2xl overflow-hidden bg-gray-100 h-96 md:h-[500px] relative">
          <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
          {product.isPreOrder && (
              <div className="absolute top-4 left-4 bg-purple-600 text-white px-4 py-2 rounded-lg font-bold shadow-lg">
                  Made to Order 🎨
              </div>
          )}
        </div>
        
        <div className="flex flex-col justify-center">
          <div className="flex items-center gap-2 mb-2">
            <span className="bg-indigo-100 text-indigo-800 px-3 py-1 rounded-full text-sm font-medium">{product.category}</span>
            <div className="flex items-center text-yellow-500 text-sm">
              <Star className="h-4 w-4 fill-current" />
              <span className="ml-1 text-gray-600">{product.rating} ({product.reviews} verified reviews)</span>
            </div>
          </div>
          
          <h1 className="text-4xl font-bold text-gray-900 mb-4">{product.name}</h1>
          <p className="text-gray-600 text-lg mb-6 leading-relaxed">{product.description}</p>
          
          <div className="flex items-center gap-6 mb-8">
            <div className="text-3xl font-bold text-gray-900">${product.price}</div>
            <div className="text-green-600 text-sm font-medium flex items-center">
              <Truck className="h-4 w-4 mr-1" /> {product.distance < 1 ? 'Available for Quick Pickup (5 min)' : 'Local Delivery'}
            </div>
          </div>

          <div className="flex gap-4">
            <button 
              onClick={() => onAddToCart(product)}
              className="flex-1 bg-indigo-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-all transform hover:scale-[1.02]"
            >
              {product.isPreOrder ? 'Pre-Order Now' : 'Add to Cart'}
            </button>
            <button 
              onClick={() => setChatOpen(true)}
              className="bg-gray-100 text-gray-700 px-6 rounded-xl font-bold hover:bg-gray-200 border border-gray-200 flex items-center gap-2"
            >
              <MessageCircle className="h-6 w-6" />
              <span className="hidden sm:inline">Chat</span>
            </button>
          </div>

          <div className="mt-8 p-4 bg-gray-50 rounded-lg border border-gray-100">
            <div className="flex justify-between items-center mb-2">
                <h4 className="font-bold text-gray-700">Store Details</h4>
                <button className="text-indigo-600 text-sm font-bold">View QR Shop</button>
            </div>
            <div className="flex items-center text-sm text-gray-500">
              <MapPin className="h-4 w-4 mr-2" /> {product.distance.toFixed(2)} km away • Open Now
            </div>
          </div>
        </div>
      </div>

      {/* Chat Modal */}
      {chatOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden flex flex-col h-[500px]">
            <div className="p-4 bg-indigo-600 text-white flex justify-between items-center">
              <h3 className="font-bold">Ask Seller (AI)</h3>
              <button onClick={() => setChatOpen(false)}><X className="h-5 w-5" /></button>
            </div>
            <div className="flex-1 p-4 overflow-y-auto bg-gray-50 space-y-3">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] p-3 rounded-2xl ${
                    m.sender === 'user' ? 'bg-indigo-600 text-white rounded-br-none' : 'bg-white border border-gray-200 text-gray-800 rounded-bl-none'
                  }`}>
                    {m.text}
                  </div>
                </div>
              ))}
              {loading && <div className="text-xs text-gray-400 text-center">Typing...</div>}
            </div>
            <div className="p-4 bg-white border-t">
              <div className="flex gap-2">
                <input 
                  className="flex-1 border rounded-full px-4 py-2 focus:outline-none focus:border-indigo-500"
                  placeholder="Can you customize this?"
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSend()}
                />
                <button onClick={handleSend} className="bg-indigo-600 text-white p-2 rounded-full hover:bg-indigo-700">
                  <Truck className="h-5 w-5 rotate-90" /> {/* Placeholder icon for send */}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const CartView: React.FC<{ cart: CartItem[], onCheckout: () => void, onRemove: (id: string) => void }> = ({ cart, onCheckout, onRemove }) => {
  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  if (cart.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-96 text-gray-500">
        <ShoppingCart className="h-16 w-16 mb-4 opacity-20" />
        <p className="text-xl font-medium">Your cart is empty</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-6">Your Cart</h1>
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mb-6">
        {cart.map(item => (
          <div key={item.id} className="flex items-center p-4 border-b border-gray-100 last:border-0">
            <img src={item.image} alt={item.name} className="w-16 h-16 object-cover rounded-lg bg-gray-100" />
            <div className="ml-4 flex-1">
              <h3 className="font-bold text-gray-900">{item.name}</h3>
              <p className="text-sm text-gray-500">${item.price} x {item.quantity}</p>
              {item.isPreOrder && <span className="text-xs text-purple-600 font-bold">Pre-Order Item</span>}
            </div>
            <div className="text-right">
              <p className="font-bold text-lg">${(item.price * item.quantity).toFixed(2)}</p>
              <button onClick={() => onRemove(item.id)} className="text-red-500 text-xs hover:underline mt-1">Remove</button>
            </div>
          </div>
        ))}
      </div>
      
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <div className="flex justify-between mb-2 text-gray-600">
          <span>Subtotal</span>
          <span>${total.toFixed(2)}</span>
        </div>
        <div className="flex justify-between mb-6 text-gray-600">
          <span>Delivery Fee</span>
          <span className="text-green-600">Free (Hyperlocal)</span>
        </div>
        <div className="flex justify-between text-xl font-bold text-gray-900 mb-8">
          <span>Total</span>
          <span>${total.toFixed(2)}</span>
        </div>
        <button 
          onClick={onCheckout}
          className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-indigo-700 transition-colors"
        >
          Proceed to Checkout
        </button>
      </div>
    </div>
  );
};