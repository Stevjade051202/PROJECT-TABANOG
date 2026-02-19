
import React, { useState, useEffect, useMemo } from 'react';
import { 
  Search, 
  Share, 
  Filter, 
  Plus, 
  User, 
  ChevronDown, 
  MoreHorizontal, 
  Loader2, 
  Wallet, 
  Banknote, 
  CreditCard, 
  ChevronLeft,
  FileText,
  MessageSquare,
  Trash2,
  ArrowUpDown,
  Printer,
  HelpCircle,
  ShoppingBag,
  ArrowLeft,
  CheckCircle2,
  Copy,
  XCircle,
  Phone,
  MapPin,
  ExternalLink,
  MessageCircle,
  Clock,
  FileDown,
  Send,
  Eye,
  MoreVertical
} from 'lucide-react';
import { backend } from '../lib/backend.ts';

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    minimumFractionDigits: 2
  }).format(value).replace('PHP', '\u20b1');
};

const formatDate = (isoString: string) => {
  const date = new Date(isoString);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = String(date.getFullYear());
  const time = date.toLocaleTimeString('en-US', { 
    hour: '2-digit', 
    minute: '2-digit', 
    hour12: true 
  });
  return `${month}/${day}/${year}, ${time}`;
};

interface TransactionsProps {
  onBack?: () => void;
  sessionUser?: any;
}

export const Transactions: React.FC<TransactionsProps> = ({ onBack, sessionUser }) => {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTx, setSelectedTx] = useState<any | null>(null);

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    setIsLoading(true);
    try {
      const data = await backend.getTransactions();
      setTransactions(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => 
      t.customer_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.items_summary?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.display_id?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [transactions, searchTerm]);

  const stats = useMemo(() => {
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];
    const sum = (arr: any[]) => arr.reduce((acc, t) => acc + Number(t.amount || t.total_price || 0), 0);
    const today = transactions.filter(t => t.created_at.startsWith(todayStr));
    return {
      today: { count: today.length, total: sum(today) },
      yesterday: { count: 42, total: 188616.79 }, // Mocking for screenshot fidelity
      week: { count: 200, total: 674750.13 },
      month: { count: 764, total: 2510671.76 }
    };
  }, [transactions]);

  if (selectedTx) {
    return <TransactionDetail tx={selectedTx} onBack={() => setSelectedTx(null)} sessionUser={sessionUser} />;
  }

  return (
    <div className="flex flex-col h-full bg-[#f9fafb] overflow-hidden">
      
      {/* Top Header Bar */}
      <div className="bg-white px-6 py-5 flex items-center justify-between border-b border-gray-100">
        <div className="flex items-center gap-4">
           <h1 className="text-2xl font-bold text-[#2d3748]">Sales history</h1>
        </div>
        <div className="flex items-center gap-6">
           <button className="flex items-center gap-1.5 text-gray-400 hover:text-gray-800 text-[13px] font-medium transition-colors"><HelpCircle size={18} /> Help</button>
           <div className="flex items-center gap-3 border-l border-gray-100 pl-6">
              <div className="w-9 h-9 rounded-full bg-[#4a5568] text-white flex items-center justify-center font-bold text-[11px] uppercase">{sessionUser?.initials || 'LM'}</div>
              <div className="flex flex-col">
                 <span className="text-[13px] font-bold text-gray-800 leading-none">{sessionUser?.name || 'Easy Sales Cindy'} <ChevronDown size={12} className="inline ml-0.5" /></span>
                 <span className="text-[10px] text-gray-400">{sessionUser?.email || 'easysales.cindy@...'}</span>
              </div>
           </div>
        </div>
      </div>

      {/* Search & Stats Section */}
      <div className="bg-white px-6 py-4 flex flex-col gap-4">
        <div className="flex items-center gap-4">
          <div className="flex-1 bg-white border border-gray-200 rounded-lg px-4 py-2.5 flex items-center gap-3 shadow-sm focus-within:ring-2 focus-within:ring-emerald-500/10 transition-all">
            <Search className="text-gray-300" size={18} />
            <input 
              type="text" 
              placeholder="Customer name or product" 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-transparent text-gray-800 text-[13px] outline-none placeholder-gray-300 font-medium"
            />
          </div>
          <button className="flex items-center gap-2 px-6 py-2.5 bg-white border border-gray-200 rounded-lg text-[13px] font-medium text-gray-600 hover:bg-gray-50 shadow-sm transition-colors">
            <Filter size={18} className="text-gray-300" /> Filter
          </button>
          <button className="flex items-center gap-2 px-6 py-2.5 bg-white border border-gray-200 rounded-lg text-[13px] font-medium text-gray-600 hover:bg-gray-50 shadow-sm transition-colors">
            <User size={18} className="text-gray-300" /> All sellers <ChevronDown size={14} className="text-gray-300" />
          </button>
        </div>

        {/* Analytical Summary Strip */}
        <div className="grid grid-cols-4 gap-8 bg-[#f9fafb] p-4 rounded-xl border border-gray-100">
           <SummaryStat label="Today" count={stats.today.count} total={stats.today.total} />
           <SummaryStat label="Yesterday" count={stats.yesterday.count} total={stats.yesterday.total} />
           <SummaryStat label="This week" count={stats.week.count} total={stats.week.total} />
           <SummaryStat label="This month" count={stats.month.count} total={stats.month.total} />
        </div>
      </div>

      {/* Main Table Section */}
      <div className="flex-1 overflow-auto custom-scrollbar bg-[#f9fafb]">
        <table className="w-full border-collapse">
          <thead className="sticky top-0 bg-[#f9fafb] z-20">
            <tr className="text-left text-[11px] font-bold text-gray-400 uppercase tracking-widest border-b border-gray-200">
               <th className="px-6 py-4">Receipt</th>
               <th className="px-6 py-4">
                  <div className="flex items-center gap-1 cursor-pointer hover:text-gray-600">
                    Date <ArrowUpDown size={12} />
                  </div>
               </th>
               <th className="px-6 py-4">Customer</th>
               <th className="px-6 py-4">Seller</th>
               <th className="px-6 py-4">Items</th>
               <th className="px-6 py-4">
                  <div className="flex items-center gap-1 cursor-pointer hover:text-gray-600">
                    Price <ArrowUpDown size={12} />
                  </div>
               </th>
               <th className="px-6 py-4 text-center">Type</th>
               <th className="px-6 py-4 text-center">Obs.</th>
               <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-100">
            {isLoading ? (
              <tr>
                <td colSpan={9} className="py-20 text-center">
                   <Loader2 size={32} className="animate-spin text-emerald-500 mx-auto opacity-40" />
                </td>
              </tr>
            ) : filteredTransactions.map((tx) => (
              <tr 
                key={tx.id} 
                onClick={() => setSelectedTx(tx)}
                className="hover:bg-gray-50 transition-colors group cursor-pointer"
              >
                <td className="px-6 py-4">
                   <div className="flex items-center gap-2">
                      <FileText size={16} className="text-gray-300" />
                      <span className="text-[12px] font-bold text-gray-500">{tx.display_id || '#00-00000'}</span>
                   </div>
                </td>
                <td className="px-6 py-4 text-[12px] text-gray-700 font-medium">
                   {formatDate(tx.created_at)}
                </td>
                <td className="px-6 py-4 text-[13px] font-bold text-gray-800">
                   {tx.customer_name || 'Walk-in Customer'}
                </td>
                <td className="px-6 py-4">
                   <div className="flex items-center gap-2 text-[12px] text-gray-500 font-medium">
                      <User size={14} className="text-gray-400" />
                      {tx.salesperson_name || 'Staff'}
                   </div>
                </td>
                <td className="px-6 py-4">
                   <span className="text-[12px] font-bold text-emerald-500 hover:underline cursor-pointer">
                      {tx.items_summary?.split(',').length || 1} item(s)
                   </span>
                </td>
                <td className="px-6 py-4">
                   <div className="flex items-center gap-2 text-[13px] font-bold text-gray-800">
                      {tx.payment_method === 'GCASH' ? <Wallet size={14} className="text-gray-300" /> : <Banknote size={14} className="text-gray-300" />}
                      {formatCurrency(tx.amount || tx.total_price)}
                   </div>
                </td>
                <td className="px-6 py-4 text-center">
                   <div className="w-1.5 h-1.5 bg-gray-100 rounded-full mx-auto" />
                </td>
                <td className="px-6 py-4 text-center">
                   {tx.notes && <MessageSquare size={16} className="text-gray-300 mx-auto" />}
                </td>
                <td className="px-6 py-4 text-right">
                   <button className="text-[#ff5c5c] hover:bg-rose-50 p-2 rounded-lg transition-all opacity-0 group-hover:opacity-100">
                      <XCircle size={16} />
                   </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

interface TransactionDetailProps {
  tx: any;
  onBack: () => void;
  sessionUser?: any;
}

const TransactionDetail: React.FC<TransactionDetailProps> = ({ tx, onBack, sessionUser }) => {
  const [copySuccess, setCopySuccess] = useState(false);
  const totalVal = tx.amount || tx.total_price || 0;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(`easycebu.kyte.site/orders/${tx.id}`);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  return (
    <div className="flex flex-col h-full bg-[#f9fafb] overflow-hidden animate-in fade-in duration-300">
      {/* Detail Header */}
      <div className="bg-white px-6 py-5 flex items-center justify-between border-b border-gray-100">
        <div className="flex items-center gap-5">
           <button onClick={onBack} className="text-slate-400 hover:text-slate-800 p-1 active:scale-90 transition-all">
             <ArrowLeft size={24} />
           </button>
           <div className="flex items-center gap-3">
             <h1 className="text-2xl font-black text-slate-800 tracking-tight">Sale {tx.display_id}</h1>
             <span className="text-sm font-medium text-slate-400 mt-1">Total {formatCurrency(totalVal)}</span>
           </div>
        </div>
        <div className="flex items-center gap-6">
           <button className="flex items-center gap-1.5 text-gray-400 hover:text-gray-800 text-[13px] font-medium transition-colors"><HelpCircle size={18} /> Help</button>
           <div className="flex items-center gap-3 border-l border-gray-100 pl-6">
              <div className="w-9 h-9 rounded-full bg-[#4a5568] text-white flex items-center justify-center font-bold text-[11px] uppercase">{sessionUser?.initials || 'LM'}</div>
              <div className="flex flex-col">
                 <span className="text-[13px] font-bold text-gray-800 leading-none">{sessionUser?.name || 'Easy Sales Cindy'} <ChevronDown size={12} className="inline ml-0.5" /></span>
                 <span className="text-[10px] text-gray-400">{sessionUser?.email || 'easysales.cindy@...'}</span>
              </div>
           </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
        <div className="max-w-6xl mx-auto space-y-6">
          
          {/* Status & Action Bar */}
          <div className="bg-white rounded-xl border border-gray-200 p-5 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="flex flex-col sm:flex-row items-center gap-8">
               <div className="flex items-center gap-3">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Status:</span>
                  <div className="flex items-center gap-1.5 text-emerald-500 font-bold text-sm">
                    <CheckCircle2 size={18} /> Completed
                  </div>
               </div>
               <div className="h-10 w-px bg-gray-100 hidden sm:block" />
               <div className="flex flex-col">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Order progress page</span>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-medium text-gray-500 truncate max-w-[200px]">easycebu.kyte.site/orders/17714622...</span>
                    <button onClick={handleCopyLink} className="flex items-center gap-1.5 text-emerald-500 font-bold text-[11px] uppercase tracking-widest hover:underline">
                      <Copy size={14} /> {copySuccess ? 'Copied' : 'Copy link'}
                    </button>
                  </div>
               </div>
            </div>
            <button className="flex items-center gap-2 text-gray-400 hover:text-rose-500 text-[11px] font-black uppercase tracking-widest transition-colors">
              <XCircle size={18} /> Cancel transaction
            </button>
          </div>

          {/* Sub Header Meta */}
          <div className="bg-gray-100/50 rounded-xl p-3 flex items-center gap-6">
             <div className="flex items-center gap-2 text-[11px] font-bold text-gray-500">
                <Clock size={14} className="text-gray-400" /> {formatDate(tx.created_at)}
             </div>
             <div className="flex items-center gap-2 text-[11px] font-bold text-gray-500">
                <User size={14} className="text-gray-400" /> {tx.salesperson_name || 'Emma'}
             </div>
          </div>

          {/* Grid Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
             
             {/* Left Column (8 units) */}
             <div className="lg:col-span-8 space-y-6">
                
                {/* Customer Card */}
                <div className="bg-white rounded-xl border border-gray-200 p-8 shadow-sm">
                   <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-6">Customer</h3>
                   <div className="flex items-start gap-6 bg-gray-50 rounded-2xl p-6 border border-gray-100">
                      <div className="w-16 h-16 rounded-[1.2rem] bg-[#4a5568] text-white flex items-center justify-center font-bold text-2xl shadow-lg">
                        {tx.customer_name?.substring(0, 1) || 'T'}
                      </div>
                      <div className="flex-1 space-y-4">
                         <h2 className="text-base font-bold text-slate-800">{tx.customer_name || 'Tiffany'}</h2>
                         <div className="space-y-3">
                            <div className="flex items-center gap-3 text-emerald-500 font-bold text-xs cursor-pointer hover:underline">
                               <MessageCircle size={16} /> +639 954 661 566
                            </div>
                            <div className="text-emerald-500 font-bold text-xs cursor-pointer hover:underline">
                               (0992) 595 5048 or 09954661566
                            </div>
                            <div className="flex items-start gap-3 text-emerald-500 font-bold text-xs cursor-pointer hover:underline">
                               <MapPin size={16} className="mt-0.5 shrink-0" />
                               <span className="leading-relaxed">Receiver Anne<br/>Exact Address Basement parking sa emall near elevator (free 15mins dropoff)<br/>Landmark Emall</span>
                            </div>
                         </div>
                      </div>
                   </div>
                </div>

                {/* Notes Card */}
                <div className="bg-white rounded-xl border border-gray-200 p-8 shadow-sm flex items-center justify-between">
                   <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Notes</h3>
                   <button className="w-8 h-8 rounded-lg bg-emerald-500 text-white flex items-center justify-center hover:bg-emerald-600 transition-all">
                      <Plus size={20} />
                   </button>
                </div>

                {/* Items Card */}
                <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                   <div className="px-8 py-5 border-b border-gray-100 bg-gray-50/50">
                      <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest">
                         {tx.items_summary?.split(',').length || 1} item(s)
                      </h3>
                   </div>
                   <div className="divide-y divide-gray-50">
                      {tx.items_summary?.split(',').map((itemStr: string, idx: number) => {
                         const parts = itemStr.trim().split('x ');
                         const qty = parts[0];
                         const name = parts[1] || itemStr;
                         return (
                            <div key={idx} className="p-8 flex items-center justify-between hover:bg-gray-50 transition-colors">
                               <div className="flex items-center gap-5 min-w-0">
                                  <div className="w-12 h-12 bg-slate-50 border border-gray-100 rounded-lg flex items-center justify-center overflow-hidden flex-shrink-0">
                                     <ShoppingBag size={20} className="text-gray-300" />
                                  </div>
                                  <div className="flex-1 min-w-0 flex items-center gap-4">
                                     <span className="text-sm font-bold text-gray-500 flex-shrink-0">{qty}x</span>
                                     <div className="flex flex-col min-w-0">
                                        <span className="text-[13px] font-bold text-slate-800 uppercase tracking-tight line-clamp-1">{name}</span>
                                        <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">6973131179669</span>
                                     </div>
                                  </div>
                                </div>
                                <div className="text-right flex flex-col items-end flex-shrink-0">
                                   <span className="text-[13px] font-black text-slate-900">{formatCurrency(totalVal)}</span>
                                   <span className="text-[10px] text-gray-300 font-bold line-through">₱2,580.00</span>
                                </div>
                            </div>
                         );
                      })}
                   </div>
                </div>

                {/* Timeline Card Placeholder */}
                <div className="bg-white rounded-xl border border-gray-200 p-8 shadow-sm">
                   <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Timeline</h3>
                   <div className="mt-6 flex flex-col gap-4">
                      <div className="flex gap-4">
                         <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 mt-1 shadow-lg shadow-emerald-500/50" />
                         <div className="flex flex-col">
                            <span className="text-xs font-bold text-slate-800">Sale finalized</span>
                            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">{formatDate(tx.created_at)}</span>
                         </div>
                      </div>
                   </div>
                </div>
             </div>

             {/* Right Column (4 units) */}
             <div className="lg:col-span-4 space-y-6">
                
                {/* Sale Summary Card */}
                <div className="bg-white rounded-xl border border-gray-200 p-8 shadow-sm space-y-6">
                   <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Sale summary</h3>
                   <div className="flex justify-between items-center text-sm font-bold text-gray-500">
                      <span>Products subtotal</span>
                      <span>{formatCurrency(totalVal)}</span>
                   </div>
                   <div className="pt-6 border-t border-gray-100 flex justify-between items-center">
                      <span className="text-lg font-black text-slate-800">Total</span>
                      <span className="text-lg font-black text-slate-900">{formatCurrency(totalVal)}</span>
                   </div>
                </div>

                {/* Payment Methods Card */}
                <div className="bg-white rounded-xl border border-gray-200 p-8 shadow-sm space-y-6">
                   <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Payment methods</h3>
                   <div className="flex items-center gap-3 bg-gray-50 rounded-xl p-3 border border-gray-100">
                      <CreditCard size={18} className="text-gray-400" />
                      <div className="flex items-center gap-1.5 text-xs font-bold text-gray-800">
                         <span className="text-gray-400">Others:</span> {formatCurrency(totalVal)}
                      </div>
                   </div>
                </div>

                {/* Receipt Card */}
                <div className="bg-white rounded-xl border border-gray-200 shadow-sm flex flex-col min-h-[500px]">
                   <div className="px-8 py-5 flex items-center justify-between border-b border-gray-100">
                      <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Receipt</h3>
                      <button className="text-[11px] font-black text-emerald-500 uppercase tracking-widest hover:underline">View</button>
                   </div>
                   
                   <div className="flex-1 p-8 flex flex-col items-center justify-center text-center">
                      <div className="max-w-[240px] w-full p-6 border-2 border-dashed border-gray-100 rounded-2xl space-y-6">
                         <h2 className="text-[11px] font-black text-slate-800 uppercase tracking-widest">RECEIPT {tx.display_id}</h2>
                         <div className="space-y-1">
                            <span className="text-[9px] font-black text-slate-800 uppercase tracking-tight">EASY CEBU</span>
                            <p className="text-[8px] text-gray-400 leading-tight uppercase font-medium">
                               Cebu Seaview Paradise<br/>
                               MC Briones Corner, MJ Cuenco Avenue<br/>
                               Brgy San Roque Cebu City - Landmark - Facing CCLEX | near<br/>
                               Sto NINO, Puso Village • +639 750 951 001 - Grow your<br/>
                               successful Food Business!
                            </p>
                         </div>
                      </div>
                   </div>

                   <div className="p-8 border-t border-gray-100 space-y-6">
                      <div className="flex justify-center gap-6 text-gray-400">
                         <button className="hover:text-emerald-500 transition-colors"><Copy size={20} /></button>
                         <button className="hover:text-emerald-500 transition-colors"><FileDown size={20} /></button>
                         <button className="hover:text-emerald-500 transition-colors"><Send size={20} /></button>
                      </div>
                      <button className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-black py-4 rounded-xl text-xs uppercase tracking-[0.2em] shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center gap-3 active:scale-95">
                         <Printer size={18} /> Print
                      </button>
                   </div>
                </div>

             </div>
          </div>

        </div>
      </div>
    </div>
  );
};

const SummaryStat = ({ label, count, total }: { label: string, count: number, total: number }) => (
  <div className="flex flex-col">
    <span className="text-[11px] font-bold text-gray-500 uppercase tracking-tight mb-1">
      {label}: <span className="text-gray-700">{count} sales</span>
    </span>
    <span className="text-[13px] font-black text-gray-800 tracking-tight">
      {formatCurrency(total)}
    </span>
  </div>
);
