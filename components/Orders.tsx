
import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Filter, 
  Clock, 
  User, 
  ChevronDown, 
  FileText,
  Loader2,
  ChevronLeft,
  X,
  CheckCircle2,
  Scan,
  Package,
  Bike,
  HelpCircle,
  MessageSquare,
  Store,
  ArrowUpDown,
  Printer,
  ChevronRight,
  Truck,
  CheckCircle,
  XCircle,
  AlertCircle,
  Phone,
  MapPin,
  ExternalLink,
  Share2,
  MoreVertical,
  History,
  Tag,
  CreditCard,
  Banknote,
  Wallet,
  Globe,
  ShieldCheck,
  Crown
} from 'lucide-react';
import { backend } from '../lib/backend.ts';
import { UserRole } from '../types.ts';

const formatPrice = (price: number) => {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    minimumFractionDigits: 2
  }).format(price).replace('PHP', '\u20b1');
};

const ORDER_STATUSES = [
  { id: 'PENDING', label: 'Pending', icon: Clock, color: 'text-gray-400' },
  { id: 'CONFIRMED', label: 'Confirmed', icon: CheckCircle2, color: 'text-emerald-500' },
  { id: 'PREPARING', label: 'Preparing', icon: Package, color: 'text-amber-500' },
  { id: 'SHIPPED', label: 'Shipped', icon: Bike, color: 'text-blue-500' },
  { id: 'DELIVERED', label: 'Delivered', icon: CheckCircle, color: 'text-emerald-600' },
  { id: 'CANCELLED', label: 'Cancelled', icon: XCircle, color: 'text-rose-500' },
];

interface OrdersProps {
  onBack?: () => void;
  sessionUser?: any;
  userRole?: UserRole;
}

export const Orders: React.FC<OrdersProps> = ({ onBack, sessionUser, userRole }) => {
  const [orders, setOrders] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [confirmComplete, setConfirmComplete] = useState(false);

  // Filters
  const [sellerFilter, setSellerFilter] = useState<'ALL' | 'Catalog' | 'Staff'>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    setIsLoading(true);
    try {
      const data = await backend.getOrders();
      setOrders(data);
    } catch (err) {
      console.error("Failed to fetch orders:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateStatus = async (orderId: string, newStatus: string) => {
    setIsUpdatingStatus(true);
    try {
      await backend.updateOrderStatus(orderId, newStatus);
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder({ ...selectedOrder, status: newStatus });
      }
    } catch (err) {
      alert("Failed to update status.");
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleCompleteSale = async () => {
    if (!selectedOrder) return;
    if (!confirmComplete) {
      setConfirmComplete(true);
      return;
    }

    setIsUpdatingStatus(true);
    try {
      await handleUpdateStatus(selectedOrder.id, 'DELIVERED');
      setConfirmComplete(false);
    } catch (err) {
      alert("Error completing sale.");
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const filteredOrders = orders.filter(o => {
    const matchesSearch = o.customer_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          o.display_id?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSeller = sellerFilter === 'ALL' || o.salesperson_name === sellerFilter || (sellerFilter === 'Catalog' && o.salesperson_name === 'Catalog');
    const matchesStatus = statusFilter === 'ALL' || o.status === statusFilter;
    
    return matchesSearch && matchesSeller && matchesStatus;
  });

  const getStatusDisplay = (status: string) => {
    const s = ORDER_STATUSES.find(st => st.id === (status || 'PENDING')) || ORDER_STATUSES[0];
    return (
      <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-gray-100 rounded shadow-sm text-[11px] font-bold text-gray-600`}>
        <s.icon size={14} className={s.color} />
        <span className="capitalize">{s.label}</span>
      </div>
    );
  };

  const openWhatsApp = (phone?: string) => {
    if (!phone) return;
    const cleanPhone = phone.replace(/\D/g, '');
    window.open(`https://wa.me/${cleanPhone}`, '_blank');
  };

  const openMaps = (address?: string) => {
    if (!address) return;
    window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`, '_blank');
  };

  return (
    <div className="flex flex-col h-full bg-[#f9fafb]">
      {/* Top Profile Bar - Now Dynamic */}
      <div className="bg-white px-6 py-3 flex items-center justify-end gap-6 border-b border-gray-100 shrink-0">
        <button className="flex items-center gap-2 text-gray-400 hover:text-gray-800 text-[13px] font-medium transition-colors">
          <HelpCircle size={18} /> Help
        </button>
        <div className="flex items-center gap-3 border-l border-gray-100 pl-6">
          <div className={`w-8 h-8 rounded-full text-white flex items-center justify-center font-bold text-[11px] ${
            userRole === 'super-admin' ? 'bg-indigo-600' : userRole === 'admin' ? 'bg-emerald-600' : 'bg-[#3e4a5d]'
          }`}>
            {sessionUser?.initials || '??'}
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="text-[13px] font-bold text-gray-800 leading-none">{sessionUser?.name || 'Loading...'}</span>
              {userRole && (
                <span className={`text-[8px] font-black px-1.5 py-0.5 rounded uppercase tracking-tighter text-white ${
                  userRole === 'super-admin' ? 'bg-indigo-600' : userRole === 'admin' ? 'bg-emerald-600' : 'bg-slate-500'
                }`}>
                  {userRole}
                </span>
              )}
            </div>
            <span className="text-[10px] text-gray-400">{sessionUser?.email || 'email@example.com'}</span>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-8 pt-6 custom-scrollbar">
        <div className="max-w-[1280px] mx-auto">
          <div className="flex items-center justify-between mb-6">
             <h1 className="text-2xl font-bold text-[#2d3748]">{filteredOrders.length} open orders</h1>
             <div className="flex items-center gap-2">
                <button className="p-2 text-gray-400 hover:bg-gray-100 rounded-lg transition-all"><Printer size={20} /></button>
                <button className="p-2 text-gray-400 hover:bg-gray-100 rounded-lg transition-all"><Share2 size={20} /></button>
             </div>
          </div>
          
          <div className="flex flex-wrap items-center gap-4 mb-8">
            <div className="flex-1 max-w-md bg-white border border-gray-200 rounded-lg px-4 py-2.5 flex items-center gap-3 focus-within:ring-2 focus-within:ring-emerald-500/10 transition-all shadow-sm">
              <Search size={18} className="text-gray-400" />
              <input 
                type="text" 
                placeholder="Item or customer" 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-transparent text-[13px] outline-none placeholder-gray-300 font-medium" 
              />
            </div>
            
            <div className="relative group">
               <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-lg text-[13px] font-medium text-gray-600 hover:bg-gray-50 transition-colors">
                 <Store size={16} className="text-gray-400" /> 
                 {sellerFilter === 'ALL' ? 'All Sellers' : sellerFilter} 
                 <ChevronDown size={14} />
               </button>
               <div className="absolute top-full left-0 mt-2 w-48 bg-white border border-gray-100 rounded-xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-20 overflow-hidden">
                  <button onClick={() => setSellerFilter('ALL')} className="w-full text-left px-4 py-2 text-xs hover:bg-gray-50 font-medium">All Sellers</button>
                  <button onClick={() => setSellerFilter('Catalog')} className="w-full text-left px-4 py-2 text-xs hover:bg-gray-50 font-medium">Catalog</button>
                  <button onClick={() => setSellerFilter('Staff')} className="w-full text-left px-4 py-2 text-xs hover:bg-gray-50 font-medium">Staff</button>
               </div>
            </div>
            
            <div className="relative group">
               <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-lg text-[13px] font-medium text-gray-600 hover:bg-gray-50 transition-colors">
                 <Clock size={16} className="text-gray-400" /> 
                 {statusFilter === 'ALL' ? 'All Status' : statusFilter}
                 <ChevronDown size={14} />
               </button>
               <div className="absolute top-full left-0 mt-2 w-48 bg-white border border-gray-100 rounded-xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-20 overflow-hidden">
                  <button onClick={() => setStatusFilter('ALL')} className="w-full text-left px-4 py-2 text-xs hover:bg-gray-50 font-medium">All Status</button>
                  <button onClick={() => setStatusFilter('DELIVERED')} className="w-full text-left px-4 py-2 text-xs hover:bg-gray-50 font-medium">Paid (Delivered)</button>
                  <button onClick={() => setStatusFilter('PENDING')} className="w-full text-left px-4 py-2 text-xs hover:bg-gray-50 font-medium">Pending</button>
               </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[13px]">
                <thead>
                  <tr className="bg-white border-b border-gray-100 text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                    <th className="px-6 py-4 font-semibold w-12 text-center">
                       <Printer size={14} />
                    </th>
                    <th className="px-6 py-4 font-semibold">Receipt</th>
                    <th className="px-6 py-4 font-semibold whitespace-nowrap">
                      <div className="flex items-center gap-1 cursor-pointer hover:text-gray-600">
                        Date <ArrowUpDown size={12} />
                      </div>
                    </th>
                    <th className="px-6 py-4 font-semibold">Customer</th>
                    <th className="px-6 py-4 font-semibold">Seller</th>
                    <th className="px-6 py-4 font-semibold">Items</th>
                    <th className="px-6 py-4 font-semibold">
                      <div className="flex items-center gap-1 cursor-pointer hover:text-gray-600">
                        Price <ArrowUpDown size={12} />
                      </div>
                    </th>
                    <th className="px-6 py-4 font-semibold">Status <HelpCircle size={12} className="inline ml-1" /></th>
                    <th className="px-6 py-4 font-semibold text-center">Type</th>
                    <th className="px-6 py-4 font-semibold text-center">Obs.</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {isLoading ? (
                    <tr>
                      <td colSpan={10} className="px-6 py-20 text-center">
                        <Loader2 size={24} className="animate-spin mx-auto text-emerald-500 opacity-50" />
                      </td>
                    </tr>
                  ) : filteredOrders.map((order) => (
                    <tr 
                      key={order.id} 
                      onClick={() => { setSelectedOrder(order); setConfirmComplete(false); }}
                      className="hover:bg-gray-50 transition-colors cursor-pointer group"
                    >
                      <td className="px-6 py-4 text-center">
                         <Printer size={16} className="text-gray-300 group-hover:text-emerald-500 transition-colors mx-auto" />
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="p-1.5 bg-gray-50 rounded text-gray-400 group-hover:bg-gray-100 transition-colors">
                            <FileText size={16} />
                          </div>
                          <span className="font-bold text-gray-500 text-[12px]">#{order.display_id.replace('#', '')}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-[12px] font-medium text-gray-600 whitespace-nowrap">
                        {new Date(order.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: '2-digit' })}, {new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true })}
                      </td>
                      <td className="px-6 py-4 text-[13px] font-bold text-gray-800">{order.customer_name}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-[12px] text-gray-500 font-medium">
                          {order.salesperson_name === 'Catalog' ? <Globe size={14} className="text-blue-400" /> : <Store size={14} className="text-emerald-400" />} 
                          {order.salesperson_name}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-[12px] font-bold text-emerald-500 hover:underline cursor-help">
                          {order.items_summary.split(',').length} {order.items_summary.split(',').length === 1 ? 'Item' : 'Items'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-[13px] font-bold text-gray-800">{formatPrice(order.total_price)}</td>
                      <td className="px-6 py-4">
                        {getStatusDisplay(order.status)}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex justify-center group/type relative">
                          {order.status === 'SHIPPED' || order.status === 'PREPARING' ? (
                            <Truck size={18} className="text-blue-500" />
                          ) : (
                            <Store size={18} className="text-emerald-500" />
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex justify-center text-gray-300 group-hover:text-amber-500 transition-colors">
                          <MessageSquare size={16} />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {filteredOrders.length === 0 && !isLoading && (
              <div className="py-20 text-center flex flex-col items-center">
                <Scan size={48} className="text-gray-100 mb-4" />
                <p className="text-gray-400 font-medium">No orders matching your filters.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-[2px]" onClick={() => setSelectedOrder(null)} />
          <div className="relative w-full max-w-3xl bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] animate-in zoom-in-95 duration-300">
            
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-white sticky top-0 z-10">
              <div className="flex items-center gap-4">
                <button onClick={() => setSelectedOrder(null)} className="p-1 text-gray-400 hover:text-gray-600 transition-colors">
                  <ChevronLeft size={24} />
                </button>
                <div className="flex flex-col">
                  <h2 className="text-[15px] font-bold text-gray-800">Order Overview</h2>
                  <span className="text-[11px] font-bold text-gray-400 uppercase">Receipt #{selectedOrder.display_id}</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                 <button className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 text-gray-600 rounded-lg text-xs font-bold hover:bg-gray-100 transition-all">
                    <Printer size={16} /> Receipt
                 </button>
                 <button onClick={() => setSelectedOrder(null)} className="p-2 text-gray-400 hover:text-gray-600">
                    <X size={20} />
                 </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div className="p-5 bg-gray-50 rounded-2xl border border-gray-100 flex flex-col gap-4">
                    <div className="flex items-center justify-between">
                       <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Customer Details</span>
                       <span className="text-[10px] font-bold text-emerald-500 bg-emerald-50 px-2 py-0.5 rounded">Regular</span>
                    </div>
                    <div className="flex items-center gap-3">
                       <div className="w-10 h-10 rounded-full bg-slate-800 text-white flex items-center justify-center font-bold text-sm">
                          {selectedOrder.customer_name?.substring(0, 2).toUpperCase()}
                       </div>
                       <div className="flex flex-col">
                          <span className="text-sm font-bold text-gray-800">{selectedOrder.customer_name}</span>
                          <span className="text-[11px] text-gray-400">hortifrutien@kyte.com</span>
                       </div>
                    </div>
                    <div className="flex items-center gap-2 pt-2 border-t border-gray-200/50">
                       <button 
                         onClick={() => openWhatsApp('09123456789')}
                         className="flex-1 flex items-center justify-center gap-2 py-2 bg-[#25D366] text-white rounded-lg text-[11px] font-bold hover:brightness-95 transition-all shadow-sm"
                       >
                          <Phone size={14} /> WhatsApp
                       </button>
                       <button className="p-2 bg-gray-200 text-gray-600 rounded-lg hover:bg-gray-300 transition-all">
                          <MoreVertical size={16} />
                       </button>
                    </div>
                 </div>

                 <div className="p-5 bg-gray-50 rounded-2xl border border-gray-100 flex flex-col gap-4">
                    <div className="flex items-center justify-between">
                       <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Delivery Route</span>
                       <Truck size={14} className="text-blue-500" />
                    </div>
                    <div className="flex items-start gap-3">
                       <MapPin size={18} className="text-gray-400 shrink-0 mt-0.5" />
                       <div className="flex flex-col">
                          <span className="text-[11px] font-bold text-gray-800">Mactan, Cebu City</span>
                          <span className="text-[10px] text-gray-400 mt-0.5">Basak, Lapu-Lapu City, 6015</span>
                       </div>
                    </div>
                    <div className="flex items-center gap-2 pt-2 border-t border-gray-200/50">
                       <button 
                         onClick={() => openMaps('Basak, Lapu-Lapu City, Cebu')}
                         className="flex-1 flex items-center justify-center gap-2 py-2 bg-blue-600 text-white rounded-lg text-[11px] font-bold hover:bg-blue-700 transition-all shadow-sm"
                       >
                          <MapPin size={14} /> Google Maps
                       </button>
                       <button className="flex-1 flex items-center justify-center gap-2 py-2 bg-[#64B7FF] text-white rounded-lg text-[11px] font-bold hover:brightness-95 transition-all shadow-sm">
                          <ExternalLink size={14} /> Waze
                       </button>
                    </div>
                 </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between px-1">
                  <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                    <History size={14} /> Timeline & Execution
                  </span>
                  {isUpdatingStatus && <Loader2 size={12} className="animate-spin text-emerald-500" />}
                </div>
                
                <div className="flex items-center gap-1.5 p-1 bg-gray-50 rounded-xl overflow-x-auto no-scrollbar scroll-smooth">
                  {ORDER_STATUSES.filter(s => s.id !== 'CANCELLED').map((status) => {
                    const isActive = selectedOrder.status === status.id;
                    return (
                      <button
                        key={status.id}
                        disabled={isUpdatingStatus}
                        onClick={() => handleUpdateStatus(selectedOrder.id, status.id)}
                        className={`flex-1 min-w-[90px] flex flex-col items-center gap-1.5 py-3 px-2 rounded-lg transition-all border
                          ${isActive 
                            ? 'bg-white border-emerald-500 text-emerald-600 shadow-sm' 
                            : 'bg-transparent border-transparent text-gray-400 hover:bg-gray-100'
                          }
                        `}
                      >
                        <status.icon size={18} className={isActive ? 'text-emerald-500' : 'text-gray-300'} />
                        <span className="text-[10px] font-bold uppercase tracking-tight">{status.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
                <div className="px-5 py-3 bg-gray-50 border-b border-gray-200 flex justify-between">
                  <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">Product Manifest</span>
                  <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">Subtotal</span>
                </div>
                <div className="divide-y divide-gray-50 max-h-[240px] overflow-y-auto custom-scrollbar">
                  {selectedOrder.items_summary.split(',').map((item: string, i: number) => {
                    const parts = item.trim().split('x ');
                    const qty = parts[0];
                    const name = parts[1] || item;
                    return (
                      <div key={i} className="px-5 py-4 flex items-center justify-between group hover:bg-gray-50 transition-colors">
                        <div className="flex items-center gap-4">
                          <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center font-bold text-[11px] text-gray-400 border border-gray-200">
                            {qty}x
                          </div>
                          <div className="flex flex-col">
                             <span className="text-[13px] font-bold text-gray-700">{name}</span>
                             <span className="text-[10px] text-gray-400 uppercase tracking-widest">SKU-{Math.floor(Math.random()*9000)+1000}</span>
                          </div>
                        </div>
                        <span className="text-[12px] font-bold text-gray-400">---</span>
                      </div>
                    );
                  })}
                </div>
                
                <div className="px-5 py-6 bg-gray-50/50 border-t border-gray-100 space-y-3">
                   <div className="flex justify-between text-xs font-bold text-gray-500">
                      <span>Subtotal</span>
                      <span>{formatPrice(selectedOrder.total_price)}</span>
                   </div>
                   <div className="flex justify-between text-xs font-bold text-gray-500">
                      <span className="flex items-center gap-1"><Tag size={12} className="text-blue-500" /> Discounts</span>
                      <span className="text-emerald-500">- ₱0.00</span>
                   </div>
                   <div className="flex justify-between text-xs font-bold text-gray-500">
                      <span className="flex items-center gap-1"><Truck size={12} /> Delivery Fee</span>
                      <span>+ ₱0.00</span>
                   </div>
                   <div className="flex justify-between items-center pt-3 border-t border-gray-200">
                      <div className="flex flex-col">
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Payment Method</span>
                        <div className="flex items-center gap-1.5 mt-1">
                           {selectedOrder.payment_method === 'GCASH' ? <Wallet size={14} className="text-blue-500" /> : <Banknote size={14} className="text-emerald-500" />}
                           <span className="text-xs font-bold text-gray-700">{selectedOrder.payment_method || 'CASH'}</span>
                        </div>
                      </div>
                      <div className="text-right">
                         <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">Grand Total</span>
                         <span className="text-[24px] font-black text-slate-900 leading-none">{formatPrice(selectedOrder.total_price)}</span>
                      </div>
                   </div>
                </div>
              </div>

              <div className="p-5 bg-amber-50 rounded-2xl border border-amber-100">
                 <div className="flex items-center gap-2 mb-2">
                    <MessageSquare size={14} className="text-amber-500" />
                    <span className="text-[10px] font-black text-amber-700 uppercase tracking-widest">Customer Observations</span>
                 </div>
                 <p className="text-xs text-amber-900 font-medium leading-relaxed italic">
                    "Please leave the package at the reception desk. Thank you!"
                 </p>
              </div>
            </div>

            <div className="p-6 bg-white border-t border-gray-100 flex items-center gap-4">
              <button 
                onClick={handleCompleteSale}
                disabled={selectedOrder.status === 'DELIVERED'}
                className={`flex-1 py-4 px-6 rounded-xl font-black text-[13px] uppercase tracking-widest transition-all flex items-center justify-center gap-3 shadow-lg active:scale-95
                  ${selectedOrder.status === 'DELIVERED' 
                    ? 'bg-gray-100 text-gray-400' 
                    : confirmComplete 
                      ? 'bg-emerald-600 text-white animate-pulse' 
                      : 'bg-emerald-500 text-white hover:bg-emerald-600'
                  }
                `}
              >
                {confirmComplete ? (
                  <>Confirm Completion</>
                ) : selectedOrder.status === 'DELIVERED' ? (
                  <><CheckCircle size={18} /> Sale Completed</>
                ) : (
                  <>Complete Sale</>
                )}
              </button>
              
              <button 
                onClick={() => handleUpdateStatus(selectedOrder.id, 'CANCELLED')}
                disabled={selectedOrder.status === 'CANCELLED' || selectedOrder.status === 'DELIVERED'}
                className="px-6 py-4 rounded-xl border border-rose-100 text-rose-500 font-bold text-[13px] hover:bg-rose-50 transition-all disabled:opacity-30 active:scale-95"
              >
                Cancel Order
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
