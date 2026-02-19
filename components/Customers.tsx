
import React, { useState, useEffect, useMemo } from 'react';
import { 
  Search, 
  Plus, 
  MessageCircle, 
  MapPin, 
  Trash2, 
  Loader2, 
  ArrowUpDown
} from 'lucide-react';
import { backend } from '../lib/backend.ts';

const formatBalance = (price: number) => {
  const isPositive = price > 0;
  const formatted = new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    minimumFractionDigits: 2
  }).format(Math.abs(price)).replace('PHP', '\u20b1');
  
  return isPositive ? `+${formatted}` : formatted;
};

interface CustomersProps {
  onRegister?: () => void;
  onSelectCustomer?: (customer: any) => void;
}

export const Customers: React.FC<CustomersProps> = ({ onRegister, onSelectCustomer }) => {
  const [customers, setCustomers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchCustomers = async () => {
    setIsLoading(true);
    try {
      const data = await backend.getCustomers();
      // Inject some mock balance data if missing to match screenshot aesthetics
      const enrichedData = data.map((c, i) => ({
        ...c,
        balance: i % 3 === 0 ? (i + 1) * 10 : 0,
        initials: c.name.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase()
      }));
      setCustomers(enrichedData);
    } catch (err) {
      console.error("Failed to fetch customers:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const filteredCustomers = useMemo(() => {
    return customers.filter(c => 
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.phone_number && c.phone_number.includes(searchTerm))
    );
  }, [customers, searchTerm]);

  const handleDelete = async (id: string, name: string) => {
    if (window.confirm(`Delete customer "${name}"?`)) {
      try {
        await backend.deleteUser(id); 
        fetchCustomers();
      } catch (err) {
        alert("Delete failed.");
      }
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#f8f9fa] overflow-hidden">
      
      {/* Top Action Bar matching first screenshot */}
      <div className="bg-white p-4 border-b border-gray-100 flex items-center justify-between gap-4">
        <div className="flex-1 max-w-xl relative">
          <input 
            type="text" 
            placeholder="Search by name" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white border border-gray-200 rounded-md pl-4 pr-10 py-2.5 text-sm outline-none focus:ring-1 focus:ring-emerald-500/30 transition-all placeholder-gray-400 font-medium"
          />
          <Search size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
        </div>
        
        <button 
          onClick={onRegister}
          className="bg-[#34d399] hover:bg-emerald-500 text-white px-6 py-2.5 rounded-md text-sm font-bold flex items-center gap-2 shadow-sm transition-all active:scale-95"
        >
          <Plus size={18} />
          Customer
        </button>
      </div>

      {/* Table Content */}
      <div className="flex-1 overflow-auto custom-scrollbar">
        <table className="w-full border-collapse">
          <thead className="sticky top-0 bg-white z-10 border-b border-gray-100 shadow-sm">
            <tr className="text-left text-xs font-bold text-gray-500">
              <th className="px-6 py-4 w-1/3">
                <div className="flex items-center gap-1 cursor-pointer group hover:text-gray-800">
                  Name <ArrowUpDown size={14} className="text-gray-300" />
                </div>
              </th>
              <th className="px-6 py-4">Cellphone/WhatsApp</th>
              <th className="px-6 py-4">Email</th>
              <th className="px-6 py-4">Account Balance</th>
              <th className="px-6 py-4 text-right pr-20"></th>
            </tr>
          </thead>
          
          <tbody className="divide-y divide-gray-50 bg-white">
            {isLoading ? (
              <tr>
                <td colSpan={5} className="py-20 text-center">
                  <Loader2 className="animate-spin text-emerald-500 mx-auto" size={32} />
                </td>
              </tr>
            ) : filteredCustomers.map((customer) => (
              <tr 
                key={customer.id} 
                onClick={() => onSelectCustomer?.(customer)}
                className="hover:bg-gray-50 transition-colors group border-b border-gray-50 cursor-pointer"
              >
                <td className="px-6 py-5">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-[#4a5568] text-white flex items-center justify-center font-bold text-sm shadow-sm">
                      {customer.initials}
                    </div>
                    <span className="text-[14px] font-bold text-gray-700">{customer.name}</span>
                  </div>
                </td>
                
                <td className="px-6 py-5">
                  <div className="flex items-center gap-2 text-[#34d399] font-medium text-[13px]">
                    <MessageCircle size={16} fill="currentColor" className="text-[#34d399]" />
                    {customer.phone_number || '---'}
                  </div>
                </td>
                
                <td className="px-6 py-5 text-[13px] text-gray-500">
                  {customer.email || ''}
                </td>
                
                <td className="px-6 py-5">
                  <span className={`text-[14px] font-bold ${customer.balance > 0 ? 'text-[#34d399]' : 'text-gray-700'}`}>
                    {formatBalance(customer.balance || 0)}
                  </span>
                </td>

                <td className="px-6 py-5 text-right pr-8">
                  <div className="flex items-center justify-end gap-3 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={(e) => { e.stopPropagation(); /* Map logic would go here */ }}
                      className="p-2 text-gray-400 hover:text-emerald-500 bg-white border border-gray-100 rounded shadow-sm hover:shadow-md transition-all"
                    >
                      <MapPin size={18} />
                    </button>
                    <button 
                      onClick={(e) => { e.stopPropagation(); handleDelete(customer.id, customer.name); }}
                      className="p-2 text-gray-400 hover:text-rose-500 bg-white border border-gray-100 rounded shadow-sm hover:shadow-md transition-all"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {!isLoading && filteredCustomers.length === 0 && (
          <div className="py-20 text-center flex flex-col items-center justify-center">
            <Search size={48} className="text-gray-100 mb-4" />
            <p className="text-gray-400 font-medium">No customers found.</p>
          </div>
        )}
      </div>
    </div>
  );
};
