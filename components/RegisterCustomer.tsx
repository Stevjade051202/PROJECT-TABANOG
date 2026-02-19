
import React, { useState } from 'react';
import { 
  ChevronLeft, 
  HelpCircle, 
  Trash2, 
  ChevronDown, 
  ArrowUp, 
  ArrowDown, 
  ShoppingBasket,
  X,
  Plus,
  Minus,
  Check,
  MessageCircle,
  Clock,
  Wallet,
  FileText,
  MapPin,
  ExternalLink
} from 'lucide-react';

interface RegisterCustomerProps {
  onBack: () => void;
  onNewOrder: () => void;
  sessionUser?: any;
}

const formatBalance = (price: number) => {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    minimumFractionDigits: 2
  }).format(price).replace('PHP', '\u20b1');
};

export const RegisterCustomer: React.FC<RegisterCustomerProps> = ({ onBack, onNewOrder, sessionUser }) => {
  const [name, setName] = useState('11th Street Hot Wings | Claire');
  const [idNumber, setIdNumber] = useState('');
  const [notes, setNotes] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('639560350581');
  const [address, setAddress] = useState('173 Mp Yap St., Kamputhaw Cebu City');
  const [addressDetails, setAddressDetails] = useState('');
  
  const [payLater, setPayLater] = useState(false);
  const [balance, setBalance] = useState(0);

  // Modal state for balance adjustment
  const [isAdjustingBalance, setIsAdjustingBalance] = useState(false);
  const [adjustmentMode, setAdjustmentMode] = useState<'ADD' | 'SUB'>('ADD');
  const [adjustmentAmount, setAdjustmentAmount] = useState('');

  const handleAdjustBalance = () => {
    const amount = parseFloat(adjustmentAmount);
    if (isNaN(amount) || amount <= 0) return;

    if (adjustmentMode === 'ADD') {
      setBalance(prev => prev + amount);
    } else {
      setBalance(prev => prev - amount);
    }

    setAdjustmentAmount('');
    setIsAdjustingBalance(false);
  };

  const openAdjustment = (mode: 'ADD' | 'SUB') => {
    setAdjustmentMode(mode);
    setAdjustmentAmount('');
    setIsAdjustingBalance(true);
  };

  return (
    <div className="flex flex-col h-full bg-[#f9fafb] overflow-hidden font-sans">
      {/* Primary Top Bar matching screenshot 1 */}
      <div className="bg-white px-6 py-4 flex items-center justify-between border-b border-gray-100 shrink-0">
        <div className="flex items-center gap-6">
          <button onClick={onBack} className="text-emerald-500 hover:bg-emerald-50 transition-all p-2 rounded-lg">
            <MessageCircle size={22} fill="currentColor" className="text-emerald-500" />
          </button>
          <span className="text-sm font-bold text-emerald-500">+639 560 350 581</span>
        </div>
        
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-3">
            <span className="text-[13px] font-medium text-gray-600">Allow customer to pay later</span>
            <button 
              onClick={() => setPayLater(!payLater)}
              className={`w-10 h-5 rounded-full transition-all relative ${payLater ? 'bg-emerald-500' : 'bg-gray-200'}`}
            >
              <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${payLater ? 'right-1' : 'left-1'}`} />
            </button>
          </div>
          <button className="p-2 text-rose-500 hover:bg-rose-50 transition-colors rounded-lg">
            <Trash2 size={20} />
          </button>
          <button 
            onClick={onNewOrder}
            className="bg-[#2dd4bf] hover:bg-[#14b8a6] text-white px-6 py-2.5 rounded-lg text-sm font-bold shadow-sm transition-all active:scale-95"
          >
            New order
          </button>
        </div>
      </div>

      {/* Customer Status Strip matching screenshot 1 */}
      <div className="bg-[#f1f3f5] px-6 py-3 border-b border-gray-100 flex items-center gap-10 shrink-0">
        <div className="flex items-center gap-2 text-gray-500">
           <Clock size={16} />
           <span className="text-[12px] font-medium">Customer since: <span className="font-bold text-gray-800">10/16/2024, 12:11 PM</span></span>
        </div>
        <div className="flex items-center gap-2 text-gray-500">
           <Wallet size={16} />
           <span className="text-[12px] font-medium">Total of: <span className="font-bold text-gray-800">{formatBalance(0)} from 0 completed orders</span></span>
        </div>
      </div>

      {/* Main Content Scroll Area */}
      <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        <div className="max-w-[1400px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column */}
          <div className="lg:col-span-7 space-y-8">
            {/* Identity Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-10 flex flex-col items-center">
              <div className="w-28 h-28 rounded-full bg-[#4a5568] mb-12 shadow-inner flex items-center justify-center">
                 <span className="text-white text-3xl font-bold">11</span>
              </div>
              <div className="w-full max-w-sm space-y-6">
                <div className="relative">
                  <span className="absolute -top-2.5 left-3 bg-white px-1 text-[11px] font-medium text-gray-400">Name</span>
                  <input 
                    type="text" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-lg px-4 py-4 text-sm font-medium text-gray-800 outline-none focus:ring-1 focus:ring-emerald-500/30 transition-all"
                  />
                </div>
                <div className="relative">
                  <input 
                    type="text" 
                    placeholder="ID #" 
                    value={idNumber}
                    onChange={(e) => setIdNumber(e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-lg px-4 py-4 text-sm outline-none focus:ring-1 focus:ring-emerald-500/30 transition-all placeholder-gray-400"
                  />
                </div>
                <div className="relative">
                  <textarea 
                    placeholder="Notes" 
                    rows={4}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-lg px-4 py-4 text-sm outline-none focus:ring-1 focus:ring-emerald-500/30 transition-all placeholder-gray-400 resize-none"
                  />
                </div>
              </div>
            </div>

            {/* Contact Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-10">
              <h3 className="text-[14px] font-bold text-gray-800 mb-8">Contact</h3>
              <div className="w-full max-w-sm mx-auto space-y-6">
                <input 
                  type="email" 
                  placeholder="Email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-white border border-gray-200 rounded-lg px-4 py-4 text-sm outline-none focus:ring-1 focus:ring-emerald-500/30 transition-all placeholder-gray-400"
                />
                
                {/* Mobile Phone Input */}
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 px-3 py-4 border border-gray-200 rounded-lg bg-white shrink-0 cursor-pointer">
                    <img src="https://flagcdn.com/w20/ph.png" alt="PH" className="w-5 h-auto rounded-sm" />
                    <ChevronDown size={14} className="text-gray-400" />
                  </div>
                  <div className="flex-1 relative">
                    <span className="absolute -top-2.5 left-3 bg-white px-1 text-[11px] font-medium text-gray-400">Phone/Mobile</span>
                    <input 
                      type="text" 
                      value={'+' + mobile}
                      onChange={(e) => setMobile(e.target.value.replace('+', ''))}
                      className="w-full bg-white border border-gray-200 rounded-lg px-4 py-4 text-sm font-medium text-gray-800 outline-none focus:ring-1 focus:ring-emerald-500/30 transition-all"
                    />
                  </div>
                </div>

                {/* Landline Input */}
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 px-3 py-4 border border-gray-200 rounded-lg bg-white shrink-0 cursor-pointer">
                    <img src="https://flagcdn.com/w20/ph.png" alt="PH" className="w-5 h-auto rounded-sm" />
                    <ChevronDown size={14} className="text-gray-400" />
                  </div>
                  <div className="flex-1 relative">
                    <input 
                      type="text" 
                      placeholder="Phone number" 
                      className="w-full bg-white border border-gray-200 rounded-lg px-4 py-4 text-sm outline-none focus:ring-1 focus:ring-emerald-500/30 transition-all placeholder-gray-400"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Address Card matching screenshot 2 */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-10">
              <h3 className="text-[14px] font-bold text-gray-800 mb-6">Address</h3>
              <div className="w-full max-w-sm mx-auto space-y-6">
                <button className="flex items-center gap-2 text-[13px] font-bold text-emerald-500 hover:underline transition-all mb-4">
                  <MapPin size={16} /> View on the map
                </button>
                <div className="relative">
                  <span className="absolute -top-2.5 left-3 bg-white px-1 text-[11px] font-medium text-gray-400">Address</span>
                  <input 
                    type="text" 
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-lg px-4 py-4 text-sm font-medium text-gray-800 outline-none focus:ring-1 focus:ring-emerald-500/30 transition-all"
                  />
                </div>
                <div className="relative">
                  <input 
                    type="text" 
                    placeholder="Address details" 
                    value={addressDetails}
                    onChange={(e) => setAddressDetails(e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-lg px-4 py-4 text-sm outline-none focus:ring-1 focus:ring-emerald-500/30 transition-all placeholder-gray-400"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="lg:col-span-5 space-y-8">
            {/* Account Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 flex flex-col items-center relative">
              <button className="absolute top-6 right-8 flex items-center gap-1.5 text-[12px] font-bold text-emerald-500 hover:underline">
                 <FileText size={16} /> See statement
              </button>
              
              <h3 className="text-[11px] font-black text-gray-400 uppercase tracking-widest mb-10 mt-2">ACCOUNT</h3>
              <span className="text-[11px] font-black text-gray-400 uppercase tracking-widest mb-4">CURRENT ACCOUNT BALANCE</span>
              <div className="text-[54px] font-black text-[#1e2532] tracking-tighter mb-12 leading-none">
                {formatBalance(balance)}
              </div>
              <div className="flex items-center gap-16">
                <button 
                  onClick={() => openAdjustment('ADD')}
                  className="flex items-center gap-2.5 text-emerald-500 font-bold text-sm hover:underline transition-all uppercase tracking-widest"
                >
                  <ArrowUp size={20} /> Add
                </button>
                <button 
                  onClick={() => openAdjustment('SUB')}
                  className="flex items-center gap-2.5 text-rose-500 font-bold text-sm hover:underline transition-all uppercase tracking-widest"
                >
                  <ArrowDown size={20} /> Subtract
                </button>
              </div>
            </div>

            {/* Empty State Order Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 flex flex-col items-center justify-center text-center">
               <div className="relative mb-10">
                 <div className="w-24 h-24 bg-[#f0fdf4] rounded-full flex items-center justify-center">
                    <ShoppingBasket size={44} className="text-[#34d399] opacity-60" />
                 </div>
                 <div className="absolute bottom-0.5 right-0.5 w-8 h-8 bg-white rounded-full border-2 border-[#34d399] flex items-center justify-center text-[13px] font-black text-[#34d399]">
                    0
                 </div>
               </div>
               <p className="text-[15px] font-bold text-gray-700 mb-10">This customer hasn't placed orders yet.</p>
               <button 
                onClick={onNewOrder}
                className="bg-[#2dd4bf] hover:bg-[#14b8a6] text-white px-12 py-3.5 rounded-xl text-sm font-bold shadow-lg shadow-emerald-500/10 transition-all active:scale-95"
               >
                 New order
               </button>
            </div>
          </div>
        </div>
      </div>

      {/* Balance Adjustment Modal */}
      {isAdjustingBalance && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 animate-in fade-in duration-300">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsAdjustingBalance(false)} />
          <div className="relative w-full max-w-sm bg-white rounded-[2rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-500">
            <div className={`p-8 ${adjustmentMode === 'ADD' ? 'bg-emerald-500' : 'bg-rose-500'} text-white text-center`}>
              <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-white/30">
                {adjustmentMode === 'ADD' ? <Plus size={32} /> : <Minus size={32} />}
              </div>
              <h2 className="text-xl font-black uppercase tracking-tight">
                {adjustmentMode === 'ADD' ? 'Add to balance' : 'Subtract from balance'}
              </h2>
            </div>
            
            <div className="p-8 space-y-6">
              <div className="relative">
                <span className="absolute left-5 top-1/2 -translate-y-1/2 text-2xl font-black text-slate-300">₱</span>
                <input 
                  autoFocus
                  type="number" 
                  value={adjustmentAmount}
                  onChange={(e) => setAdjustmentAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl pl-12 pr-6 py-5 text-2xl font-black text-slate-800 outline-none focus:border-emerald-500 focus:bg-white transition-all"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-3">
                <button 
                  onClick={() => setIsAdjustingBalance(false)}
                  className="py-4 rounded-xl text-[11px] font-black uppercase tracking-widest text-slate-400 bg-slate-50 hover:bg-slate-100 transition-all"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleAdjustBalance}
                  className={`py-4 rounded-xl text-[11px] font-black uppercase tracking-widest text-white shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2 ${
                    adjustmentMode === 'ADD' ? 'bg-emerald-500 shadow-emerald-500/20 hover:bg-emerald-600' : 'bg-rose-500 shadow-rose-500/20 hover:bg-rose-600'
                  }`}
                >
                  <Check size={16} strokeWidth={3} />
                  Confirm
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
