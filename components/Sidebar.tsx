
import React, { useEffect, useState } from 'react';
import { MENU_ITEMS } from '../constants.tsx';
import { LogOut, Leaf } from 'lucide-react';
import { backend } from '../lib/backend.ts';
import { UserRole } from '../types.ts';

interface SidebarProps {
  activeView: string;
  onNavigate: (view: string) => void;
  onLogout: () => void;
  userRole: UserRole;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeView, onNavigate, onLogout, userRole }) => {
  const [sessionUser, setSessionUser] = useState<any>(null);

  useEffect(() => {
    backend.getSession().then(setSessionUser);
  }, []);

  const isAdmin = userRole === 'super-admin' || userRole === 'admin';
  
  // Filter menu items based on staff view from the screenshot
  const visibleItems = isAdmin 
    ? MENU_ITEMS 
    : MENU_ITEMS.filter(item => ['checkout', 'orders', 'products', 'customers', 'transactions'].includes(item.id));

  return (
    <div className="flex flex-col h-full w-[240px] bg-[#2d3748] text-gray-300 flex-shrink-0 overflow-hidden select-none">
      
      {/* Branding Header matching screenshot */}
      <div className="p-4 pt-6">
        <h2 className="text-white font-black text-lg leading-none uppercase tracking-tight mb-2">Easy Cebu</h2>
        <div className="flex items-center gap-2 mb-6">
          <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-emerald-900/40 text-emerald-400 uppercase border border-emerald-500/20">Plan: Prime</span>
          <span className="text-[10px] font-bold text-gray-400 hover:text-white cursor-pointer transition-colors">Manage</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar">
        <nav className="space-y-0.5">
          {visibleItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`w-full flex items-center px-4 py-3 text-sm transition-colors relative group
                  ${isActive 
                    ? 'text-white bg-white/10' 
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                  }`}
              >
                <item.icon 
                  size={20} 
                  className={`mr-3 ${isActive ? 'text-white' : 'text-gray-400'} transition-colors`} 
                />
                <span className={`font-medium ${isActive ? 'text-white' : ''}`}>
                    {item.label}
                </span>
                
                {item.badge && (
                  <span className={`ml-auto text-[10px] font-bold px-2 py-0.5 rounded
                    ${item.badgeColor === 'blue' ? 'bg-cyan-900/40 text-cyan-400' : 'bg-gray-700 text-gray-400'}`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Logout at Bottom */}
      <div className="mt-auto border-t border-white/5 p-4">
        <button onClick={onLogout} className="flex items-center gap-3 text-gray-500 hover:text-white transition-colors">
          <LogOut size={18} />
          <span className="font-bold uppercase tracking-widest text-[10px]">Log Out</span>
        </button>
      </div>
    </div>
  );
};
