
import React, { useState, useMemo, useEffect } from 'react';
import { 
  Search, 
  ShoppingCart, 
  Star,
  ChevronLeft,
  ChevronRight,
  X,
  Tag,
  Loader2,
  AlertTriangle,
  User,
  Wallet,
  Banknote,
  CreditCard,
  ChevronDown,
  Trash2,
  Zap,
  LayoutGrid,
  List,
  HelpCircle,
  CheckCircle2,
  FileCheck
} from 'lucide-react';
import { MOCK_PRODUCTS } from '../constants.tsx';
import { Product } from '../types';
import { backend } from '../lib/backend.ts';

interface CartItem {
  product: Product;
  quantity: number;
  overridePrice?: number;
  discount?: number; 
}

const formatPrice = (price: number) => {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    minimumFractionDigits: 2
  }).format(price).replace('PHP', '\u20b1');
};

type PaymentMethod = 'CASH' | 'GCASH' | 'DEBIT_CARD' | 'CREDIT_CARD' | 'CHECK' | 'PAY_LATER' | 'OTHER';

export const Checkout: React.FC = () => {
  const [isCartVisibleOnMobile, setIsCartVisibleOnMobile] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  
  const [customerSearch, setCustomerSearch] = useState('');
  const [allCustomers, setAllCustomers] = useState<any[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<any | null>(null);
  const [isCustomerDropdownOpen, setIsCustomerDropdownOpen] = useState(false);
  
  const [deliveryFee, setDeliveryFee] = useState(0);
  const [globalDiscount, setGlobalDiscount] = useState(0);
  
  const [checkoutStep, setCheckoutStep] = useState<'catalog' | 'payment' | 'receipt'>('catalog');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | null>(null);

  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [sessionUser, setSessionUser] = useState<any>(null);

  useEffect(() => {
    fetchProducts();
    fetchCustomers();
    backend.getSession().then(setSessionUser);
  }, []);

  const fetchProducts = async () => {
    try {
      const data = await backend.getProducts();
      setProducts(data.length > 0 ? data : MOCK_PRODUCTS);
    } catch (err) {
      setProducts(MOCK_PRODUCTS);
    }
  };

  const fetchCustomers = async () => {
    try {
      const data = await backend.getCustomers();
      setAllCustomers(data);
    } catch (err) {}
  };

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || (p.code && p.code.includes(searchQuery));
      const matchesCategory = selectedCategory === 'ALL' || p.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [searchQuery, selectedCategory, products]);

  const addToCart = (product: Product) => {
    if (product.stock <= 0) {
      setErrorMessage(`${product.name} is out of stock.`);
      setTimeout(() => setErrorMessage(null), 3000);
      return;
    }
    setCart(prev => {
      const idx = prev.findIndex(item => item.product.id === product.id);
      if (idx !== -1) return prev.map((item, i) => i === idx ? { ...item, quantity: item.quantity + 1 } : item);
      return [...prev, { product, quantity: 1 }];
    });
  };

  const removeFromCart = (index: number) => setCart(prev => prev.filter((_, i) => i !== index));

  const subtotal = useMemo(() => {
    return cart.reduce((sum, item) => {
      const price = item.overridePrice ?? item.product.price;
      return sum + (price * item.quantity - (item.discount ?? 0));
    }, 0);
  }, [cart]);

  const grandTotal = useMemo(() => Math.max(0, subtotal + deliveryFee - globalDiscount), [subtotal, deliveryFee, globalDiscount]);

  const handleFinishSale = async () => {
    if (!paymentMethod || isProcessing) return;
    setIsProcessing(true);
    setErrorMessage(null);
    try {
      await backend.processTransaction(
        cart.map(i => ({ product: { ...i.product, price: i.overridePrice ?? i.product.price }, quantity: i.quantity })), 
        selectedCustomer?.name || 'Walk-in Customer', 
        paymentMethod
      );
      setCheckoutStep('receipt');
    } catch (err: any) {
      console.error("Transaction Error:", err);
      setErrorMessage(err.message || "The transaction could not be completed. Please try again or check your connection.");
    } finally {
      setIsProcessing(false);
    }
  };

  const resetSale = () => {
    setCart([]); 
    setSelectedCustomer(null); 
    setGlobalDiscount(0); 
    setDeliveryFee(0); 
    setCheckoutStep('catalog'); 
    setPaymentMethod(null); 
    setErrorMessage(null);
    setIsCartVisibleOnMobile(false); 
    fetchProducts();
  };

  const filteredCustomers = useMemo(() => {
    if (!customerSearch.trim()) return allCustomers.slice(0, 10);
    return allCustomers.filter(c => c.name.toLowerCase().includes(customerSearch.toLowerCase()));
  }, [allCustomers, customerSearch]);

  if (checkoutStep === 'receipt') {
    return (
      <div className="fixed inset-0 z-[200] bg-[#f9fafb] flex flex-col items-center justify-center p-6 animate-in fade-in duration-500">
        <div className="w-full max-w-md bg-white rounded-[2rem] lg:rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col items-center p-8 lg:p-10 text-center animate-in zoom-in-95 duration-500">
           <div className="bg-emerald-500 w-20 h-20 lg:w-24 lg:h-24 rounded-full flex items-center justify-center mb-6 lg:mb-8 shadow-xl shadow-emerald-500/20">
              <CheckCircle2 size={40} className="text-white" />
           </div>
           <h2 className="text-2xl lg:text-3xl font-black text-slate-800 uppercase tracking-tighter">Sale Complete</h2>
           <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px] lg:text-[11px] mt-2 mb-8 lg:mb-10">Inventory & Records Updated</p>
           
           <div className="w-full bg-slate-50 rounded-2xl p-6 mb-8 text-left border border-slate-100">
              <div className="flex justify-between items-center mb-4">
                 <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Collected</span>
                 <span className="text-lg lg:text-xl font-black text-slate-900">{formatPrice(grandTotal)}</span>
              </div>
              <div className="flex justify-between items-center text-[10px] lg:text-[11px] font-bold text-slate-500">
                 <span>Payment Method</span>
                 <span className="uppercase tracking-widest text-emerald-600 font-black">{paymentMethod?.replace('_', ' ')}</span>
              </div>
           </div>

           <button onClick={resetSale} className="w-full bg-slate-900 text-white font-black py-4 lg:py-5 rounded-xl lg:rounded-2xl text-[11px] lg:text-[12px] uppercase tracking-[0.25em] shadow-xl hover:bg-slate-800 transition-all">Make a New Sale</button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full bg-[#f9fafb] flex-col lg:flex-row overflow-hidden relative font-sans">
      
      {/* CATALOG AREA */}
      <div className={`flex-1 flex flex-col h-full overflow-hidden ${isCartVisibleOnMobile ? 'hidden lg:flex' : 'flex'}`}>
        <div className="bg-white border-b border-gray-100 flex flex-col">
          <div className="px-4 lg:px-6 py-4 flex items-center justify-between">
            <h1 className="text-xl lg:text-2xl font-bold text-[#2d3748]">Sell</h1>
            <div className="flex items-center gap-4 lg:gap-6">
               <button className="hidden sm:flex items-center gap-1.5 text-slate-400 hover:text-slate-800 text-[13px] font-medium transition-colors"><HelpCircle size={16} /> Help</button>
               
               <button 
                onClick={() => setIsCartVisibleOnMobile(true)}
                className="lg:hidden relative p-2 bg-emerald-50 text-emerald-600 rounded-lg hover:bg-emerald-100 transition-colors"
               >
                 <ShoppingCart size={22} />
                 {cart.length > 0 && (
                   <span className="absolute -top-1 -right-1 bg-emerald-600 text-white text-[9px] font-black w-4 h-4 rounded-full flex items-center justify-center border-2 border-white">
                     {cart.length}
                   </span>
                 )}
               </button>

               <div className="flex items-center gap-3 sm:pl-6 sm:border-l border-gray-100 sm:pl-6">
                  <div className="w-8 h-8 lg:w-9 lg:h-9 rounded-full bg-[#4a5568] text-white flex items-center justify-center font-bold text-[10px] lg:text-[11px] uppercase">{sessionUser?.initials || 'LM'}</div>
                  <div className="hidden lg:flex flex-col">
                     <span className="text-[13px] font-bold text-gray-800 leading-none">{sessionUser?.name || 'Staff User'} <ChevronDown size={12} className="inline ml-0.5" /></span>
                     <span className="text-[10px] text-gray-400">{sessionUser?.email || 'staff@easycebu.com'}</span>
                  </div>
               </div>
            </div>
          </div>
          
          <div className="px-4 lg:px-6 py-3 bg-[#f9fafb] flex items-center gap-3 lg:gap-4">
             <div className="flex-1 bg-white border border-gray-200 rounded-lg px-4 py-2 flex items-center gap-3 shadow-sm focus-within:ring-2 focus-within:ring-emerald-500/10 transition-all">
                <Search className="text-gray-300 flex-shrink-0" size={18} />
                <input 
                  type="text" placeholder="Name or code" 
                  value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-transparent text-gray-800 text-[13px] outline-none placeholder-gray-300 font-medium"
                />
             </div>
             <div className="hidden sm:block relative group">
                <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-[13px] font-medium text-gray-600 hover:bg-gray-50 shadow-sm transition-colors">
                  <Tag size={16} className="text-gray-300" /> Categories <ChevronDown size={14} />
                </button>
             </div>
             <div className="flex items-center bg-white border border-gray-200 rounded-lg shadow-sm">
                <button className="p-2 text-gray-300 border-r border-gray-100"><LayoutGrid size={18} /></button>
                <button className="hidden xs:block p-2 text-gray-300 border-r border-gray-100"><Zap size={18} /></button>
                <button className="p-2 text-gray-400"><List size={18} /></button>
             </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 lg:p-6 custom-scrollbar">
          {errorMessage && (
             <div className="mb-6 bg-rose-50 border border-rose-200 p-4 rounded-xl flex items-start gap-3 text-rose-600 animate-in fade-in slide-in-from-top-4">
               <AlertTriangle size={20} className="flex-shrink-0" />
               <p className="text-sm font-medium">{errorMessage}</p>
             </div>
          )}
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-3 lg:gap-4">
            {filteredProducts.map((product) => (
              <div 
                key={product.id} 
                onClick={() => addToCart(product)} 
                className={`bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden cursor-pointer hover:shadow-md transition-all active:scale-[0.98] group relative flex flex-col`}
              >
                {product.isStarred && <div className="absolute top-2 left-2 z-10 text-orange-400"><Star size={16} fill="currentColor" /></div>}
                <div className={`aspect-square ${product.imageColor || 'bg-slate-100'} flex items-center justify-center relative overflow-hidden`}>
                   {product.imageUrl ? <img src={product.imageUrl} className="w-full h-full object-cover" /> : <span className="text-xl lg:text-2xl font-bold text-slate-300 uppercase">{product.name.substring(0, 1)}</span>}
                </div>
                <div className="bg-[#4a5568] p-2 lg:p-2.5 flex flex-col">
                   <h3 className="text-[10px] lg:text-[11px] font-bold text-white uppercase tracking-tight line-clamp-2 leading-tight min-h-[2.2rem]">
                     <span className="text-orange-400 mr-1">★</span> {product.name}
                   </h3>
                   <div className="text-[11px] lg:text-[12px] font-black text-white mt-1">{formatPrice(product.price)}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CART AREA */}
      <div className={`fixed inset-0 z-[60] bg-white flex flex-col lg:relative lg:inset-auto lg:w-[380px] lg:border-l lg:border-gray-200 lg:flex ${isCartVisibleOnMobile ? 'flex animate-in slide-in-from-right duration-300' : 'hidden lg:flex'}`}>
        
        <div className="lg:hidden p-4 border-b border-gray-100 bg-white flex items-center justify-between">
           <button onClick={() => setIsCartVisibleOnMobile(false)} className="text-gray-400 hover:text-gray-800 p-2">
              <ChevronLeft size={24} />
           </button>
           <h2 className="text-base font-bold text-gray-800 uppercase tracking-tight">Shopping Cart</h2>
           <div className="w-10"></div>
        </div>

        <div className="p-4 border-b border-gray-100 bg-white flex items-center justify-end">
           <button 
             onClick={() => setIsCustomerDropdownOpen(!isCustomerDropdownOpen)}
             className={`text-[13px] font-medium text-emerald-500 hover:text-emerald-600 flex items-center gap-1`}
           >
             <User size={16} className="text-emerald-500/50" />
             {selectedCustomer ? selectedCustomer.name : 'Select customer'}
           </button>
           {isCustomerDropdownOpen && (
              <div className="absolute top-12 right-4 w-64 bg-white border border-gray-200 rounded-xl shadow-2xl z-[70] overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                 <div className="p-3 border-b border-slate-50"><input autoFocus type="text" placeholder="Search customers..." value={customerSearch} onChange={e => setCustomerSearch(e.target.value)} className="w-full text-xs font-bold outline-none" /></div>
                 <div className="max-h-48 overflow-y-auto">
                    {filteredCustomers.map(cust => (
                      <button key={cust.id} onClick={() => { setSelectedCustomer(cust); setIsCustomerDropdownOpen(false); }} className="w-full px-4 py-3 text-left hover:bg-emerald-50 flex flex-col border-b last:border-0 border-slate-50">
                         <span className="text-xs font-bold text-slate-800 uppercase">{cust.name}</span>
                         <span className="text-[10px] text-slate-400">{cust.phone_number || 'No phone'}</span>
                      </button>
                    ))}
                 </div>
              </div>
           )}
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar bg-white">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center p-8 lg:p-12 text-center">
              <div className="relative mb-6 lg:mb-8">
                 <div className="w-20 h-20 lg:w-24 lg:h-24 rounded-full bg-[#f0f9ff] flex items-center justify-center">
                    <ShoppingCart size={32} className="text-emerald-500/40" />
                 </div>
                 <div className="absolute -bottom-2 -right-2 bg-white rounded-full p-2 shadow-sm border border-gray-50">
                    <ArrowDownIcon className="text-emerald-500" size={20} />
                 </div>
              </div>
              <h3 className="text-base lg:text-lg font-bold text-gray-800 mb-2">Your cart is empty.</h3>
              <p className="text-xs lg:text-sm text-gray-400 leading-relaxed max-w-[200px] mx-auto">Click on the products to add them to the sale.</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {cart.map((item, idx) => (
                <div key={idx} className="p-4 flex items-center justify-between group hover:bg-slate-50 transition-colors">
                   <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className="w-8 h-8 lg:w-10 lg:h-10 rounded bg-slate-100 flex items-center justify-center text-[11px] lg:text-[12px] font-bold text-slate-500 flex-shrink-0">{item.quantity}x</div>
                      <div className="flex flex-col min-w-0">
                         <span className="text-[12px] lg:text-[13px] font-bold text-gray-800 uppercase tracking-tight truncate">{item.product.name}</span>
                         <span className="text-[10px] lg:text-[11px] text-gray-400">{formatPrice(item.overridePrice ?? item.product.price)}</span>
                      </div>
                   </div>
                   <div className="flex items-center gap-3 lg:gap-4 ml-3">
                      <span className="text-[12px] lg:text-[13px] font-black text-gray-800 whitespace-nowrap">{formatPrice(((item.overridePrice ?? item.product.price) * item.quantity))}</span>
                      <button onClick={() => removeFromCart(idx)} className="p-2 text-slate-300 hover:text-rose-500 transition-colors"><Trash2 size={16} /></button>
                   </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-4 bg-white border-t border-gray-100 sticky bottom-0 z-10">
           <div className="flex items-center gap-3">
              <button 
                onClick={() => setCart([])}
                className="w-12 h-12 flex items-center justify-center rounded-lg border border-gray-200 text-gray-300 hover:text-rose-500 transition-colors flex-shrink-0"
              >
                <Trash2 size={20} />
              </button>
              <button 
                onClick={() => { setErrorMessage(null); setCheckoutStep('payment'); }}
                disabled={cart.length === 0}
                className={`flex-1 h-12 rounded-lg font-bold text-[13px] transition-all flex items-center justify-center gap-2
                   ${(cart.length > 0) 
                     ? 'bg-slate-900 text-white shadow-lg hover:bg-emerald-600' 
                     : 'bg-[#f0f0f0] text-gray-300 cursor-not-allowed'}
                `}
              >
                Go to payment <ChevronRight size={16} />
              </button>
           </div>
        </div>
      </div>

      {/* PAYMENT OVERLAY */}
      {checkoutStep === 'payment' && (
        <div className="fixed inset-0 z-[200] bg-slate-900/60 flex items-center justify-center p-4 lg:p-6 backdrop-blur-sm animate-in fade-in duration-300 overflow-y-auto">
           <div className="w-full max-w-lg bg-white rounded-[1.5rem] lg:rounded-[2rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-500 my-auto">
              <div className="p-6 lg:p-8 border-b border-gray-100 flex justify-between items-center">
                 <h2 className="text-xl lg:text-2xl font-black uppercase tracking-tight">Complete Sale</h2>
                 <button onClick={() => setCheckoutStep('catalog')} className="p-2 text-gray-300 hover:text-gray-800 transition-colors"><X size={24} /></button>
              </div>
              <div className="p-6 lg:p-8 space-y-6">
                 {errorMessage && (
                    <div className="bg-rose-50 border border-rose-200 p-4 rounded-xl flex items-start gap-3 text-rose-600 animate-in shake duration-300">
                      <AlertTriangle size={20} className="flex-shrink-0 mt-0.5" />
                      <p className="text-sm font-bold uppercase tracking-tight">{errorMessage}</p>
                    </div>
                 )}
                 <div className="grid grid-cols-1 gap-3 overflow-y-auto max-h-[50vh] pr-2 custom-scrollbar">
                    <PaymentOption active={paymentMethod === 'CASH'} onClick={() => { setPaymentMethod('CASH'); setErrorMessage(null); }} icon={Banknote} label="Cash" color="bg-emerald-500" />
                    <PaymentOption active={paymentMethod === 'GCASH'} onClick={() => { setPaymentMethod('GCASH'); setErrorMessage(null); }} icon={Wallet} label="GCash" color="bg-blue-600" />
                    <PaymentOption active={paymentMethod === 'DEBIT_CARD'} onClick={() => { setPaymentMethod('DEBIT_CARD'); setErrorMessage(null); }} icon={CreditCard} label="Debit Card" color="bg-indigo-500" />
                    <PaymentOption active={paymentMethod === 'CREDIT_CARD'} onClick={() => { setPaymentMethod('CREDIT_CARD'); setErrorMessage(null); }} icon={CreditCard} label="Credit Card" color="bg-violet-600" />
                    <PaymentOption active={paymentMethod === 'CHECK'} onClick={() => { setPaymentMethod('CHECK'); setErrorMessage(null); }} icon={FileCheck} label="Check" color="bg-amber-500" />
                 </div>
                 <button 
                  onClick={handleFinishSale}
                  disabled={!paymentMethod || isProcessing}
                  className="w-full bg-slate-900 text-white font-black py-4 lg:py-5 rounded-xl lg:rounded-2xl text-[11px] lg:text-[12px] uppercase tracking-[0.25em] shadow-xl hover:bg-emerald-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                 >
                   {isProcessing ? <Loader2 className="animate-spin" size={20} /> : 'Complete Transaction'}
                 </button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

const PaymentOption: React.FC<{ active: boolean, onClick: () => void, icon: any, label: string, color: string }> = ({ active, onClick, icon: Icon, label, color }) => (
  <button 
    onClick={onClick}
    className={`w-full p-4 rounded-xl flex items-center justify-between border-2 transition-all ${active ? 'border-emerald-500 bg-emerald-50/20' : 'border-slate-100 bg-white hover:border-slate-200'}`}
  >
    <div className="flex items-center gap-4">
      <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-white ${color}`}><Icon size={20} /></div>
      <span className="text-sm font-bold text-slate-800 uppercase">{label}</span>
    </div>
    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${active ? 'bg-emerald-500 border-emerald-500' : 'border-slate-200'}`}>
       {active && <CheckCircle2 size={12} className="text-white" />}
    </div>
  </button>
);

const ArrowDownIcon = ({ size, className }: { size: number, className: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M12 2L12 18" /><path d="M5 11L12 18L19 11" />
  </svg>
);
