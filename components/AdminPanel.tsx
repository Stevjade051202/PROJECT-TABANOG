
import React, { useState, useEffect } from 'react';
import { 
  Users, 
  UserPlus,
  ShieldCheck, 
  CreditCard, 
  ChevronRight,
  ChevronLeft,
  ArrowRightLeft,
  Lock,
  Activity,
  Globe,
  TrendingUp,
  Package,
  ShoppingCart,
  Crown,
  UserCircle,
  BarChart3,
  Settings,
  History,
  ShieldAlert,
  Database,
  Cpu,
  Mail,
  Key,
  Eye,
  Server,
  ToggleRight,
  Settings2,
  Trash2,
  AlertTriangle,
  Loader2,
  CheckCircle2,
  Zap,
  UserRoundCheck
} from 'lucide-react';
import { backend } from '../lib/backend.ts';
import { UserRole } from '../types.ts';

interface AdminPanelProps {
  onBack: () => void;
  onNavigateToUsers: () => void;
  onNavigateToLogs: () => void;
  onNavigateToTerminated?: () => void;
}

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    minimumFractionDigits: 2
  }).format(value).replace('PHP', '\u20b1');
};

export const AdminPanel: React.FC<AdminPanelProps> = ({ onBack, onNavigateToUsers, onNavigateToLogs, onNavigateToTerminated }) => {
  const [session, setSession] = useState<any>(null);
  const [systemStats, setSystemStats] = useState<any>(null);
  const [rlsBypass, setRlsBypass] = useState(false);

  // Quick Registration States
  const [quickName, setQuickName] = useState('');
  const [quickEmail, setQuickEmail] = useState('');
  const [quickRole, setQuickRole] = useState<UserRole>('staff');
  const [isProvisioning, setIsProvisioning] = useState(false);
  const [provisionSuccess, setProvisionSuccess] = useState(false);

  useEffect(() => {
    backend.getSession().then(setSession);
    backend.getSystemStats().then(setSystemStats);
  }, []);

  const handleQuickRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickName || !quickEmail) return;
    
    setIsProvisioning(true);
    try {
      const derivedUsername = quickEmail.split('@')[0] + Math.floor(Math.random() * 100);
      await backend.signup({
        name: quickName,
        username: derivedUsername,
        email: quickEmail,
        role: quickRole,
        password: 'pass_' + Math.random().toString(36).substring(7),
        is_active: false // ADMIN MUST STILL APPROVE
      });
      
      setProvisionSuccess(true);
      setQuickName('');
      setQuickEmail('');
      setTimeout(() => setProvisionSuccess(false), 3000);
      backend.getSystemStats().then(setSystemStats);
    } catch (err) {
      alert("Deployment failed. Check identifier uniqueness.");
    } finally {
      setIsProvisioning(false);
    }
  };

  const isSuperAdmin = session?.role === 'super-admin';

  if (!session) return null;

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-hidden items-center">
      <div className="w-full max-w-5xl bg-white h-full lg:h-[95%] lg:mt-4 flex flex-col shadow-2xl lg:rounded-[3rem] overflow-hidden border border-slate-100">
        
        {/* Superior Header */}
        <div className="px-10 py-8 flex items-center justify-between border-b sticky top-0 z-30 bg-slate-900 text-white">
          <div className="flex items-center gap-6">
            <button onClick={onBack} className="text-white/40 hover:text-white transition-all active:scale-90">
              <ChevronLeft size={28} />
            </button>
            <div>
                <h1 className="text-2xl font-black tracking-tight uppercase">
                    Super Admin Panel
                </h1>
                <p className="text-[10px] font-black uppercase tracking-[0.3em] mt-1.5 text-indigo-400">
                    System Architecture & Governance Tier
                </p>
            </div>
          </div>
          <div className={`p-4 rounded-2xl shadow-2xl ${isSuperAdmin ? 'bg-indigo-600 shadow-indigo-500/30' : 'bg-slate-800'}`}>
            {isSuperAdmin ? <Crown size={24} /> : <ShieldCheck size={24} />}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-8 lg:p-12 space-y-12 custom-scrollbar">
          
          {/* Identity Section */}
          <div className="bg-gradient-to-br from-slate-900 to-indigo-950 rounded-[3rem] p-10 text-white relative overflow-hidden shadow-2xl border border-white/5">
             <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full -mr-32 -mt-32 blur-3xl pointer-events-none" />
             <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
                <div className="flex items-center gap-8">
                   <div className="w-24 h-24 rounded-[2rem] bg-white text-slate-900 flex items-center justify-center font-black text-4xl shadow-[0_0_50px_rgba(255,255,255,0.2)] border-4 border-indigo-500/20">
                     {session.initials}
                   </div>
                   <div>
                     <div className="flex items-center gap-3">
                        <h2 className="text-3xl font-black tracking-tight uppercase leading-none">{session.name}</h2>
                        <span className="bg-emerald-500/20 text-emerald-400 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest border border-emerald-500/30">Active Session</span>
                     </div>
                     <p className="text-xs font-bold text-white/40 uppercase tracking-[0.4em] mt-3">
                        {isSuperAdmin ? 'Elevated Access Enabled' : 'Administrator Clearance'} // ID: {session.id.substring(0,8)}
                     </p>
                   </div>
                </div>

                {systemStats?.pendingCount > 0 && (
                   <div className="bg-rose-500/20 backdrop-blur-xl border border-rose-500/30 p-6 rounded-3xl flex items-center gap-4 animate-pulse">
                      <UserRoundCheck className="text-rose-400" size={24} />
                      <div className="flex flex-col">
                         <span className="text-[9px] font-black uppercase tracking-widest text-rose-300">Action Required</span>
                         <span className="text-xs font-bold text-white">{systemStats.pendingCount} Pending Approvals</span>
                      </div>
                      <button 
                        onClick={onNavigateToUsers}
                        className="bg-rose-500 text-white p-2 rounded-lg hover:bg-rose-600 transition-colors"
                      >
                         <ChevronRight size={18} />
                      </button>
                   </div>
                )}
             </div>
          </div>

          {/* Quick Staff Registration Form */}
          <div className="bg-white border-2 border-slate-100 rounded-[3rem] p-10 shadow-xl">
             <div className="flex items-center gap-3 mb-8">
                <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-lg shadow-indigo-500/20">
                   <Zap size={20} />
                </div>
                <div>
                  <h2 className="text-xl font-black text-slate-800 uppercase tracking-tight">Rapid Personnel Deployment</h2>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Provision new staff access instantly</p>
                </div>
             </div>

             <form onSubmit={handleQuickRegister} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                <div className="space-y-1">
                   <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest px-1">Full Name</label>
                   <input type="text" required value={quickName} onChange={e => setQuickName(e.target.value)} placeholder="Display Name" className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 text-sm font-bold text-slate-900 outline-none focus:bg-white focus:border-indigo-500 transition-all uppercase" />
                </div>
                <div className="space-y-1">
                   <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest px-1">Email Address</label>
                   <input type="email" required value={quickEmail} onChange={e => setQuickEmail(e.target.value)} placeholder="email@example.com" className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 text-sm font-bold text-slate-900 outline-none focus:bg-white focus:border-indigo-500 transition-all" />
                </div>
                <div className="space-y-1">
                   <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest px-1">Assigned Role</label>
                   <select value={quickRole} onChange={e => setQuickRole(e.target.value as UserRole)} className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 text-sm font-bold text-slate-900 outline-none focus:bg-white focus:border-indigo-500 transition-all uppercase appearance-none"><option value="staff">Staff</option><option value="sales">Sales</option><option value="intern">Intern</option></select>
                </div>
                <button type="submit" disabled={isProvisioning} className={`w-full py-3 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all shadow-lg active:scale-95 flex items-center justify-center gap-2 ${provisionSuccess ? 'bg-emerald-500 text-white' : 'bg-slate-900 text-white hover:bg-indigo-600'}`}>
                  {isProvisioning ? <Loader2 size={16} className="animate-spin" /> : provisionSuccess ? <CheckCircle2 size={16} /> : <UserPlus size={16} />}
                  {isProvisioning ? 'Deploying...' : provisionSuccess ? 'Deploy Ready' : 'Provision Staff'}
                </button>
             </form>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="space-y-6">
                <SectionHeader icon={Users} title="User Governance" />
                <div className="space-y-3">
                    <ModuleButton icon={Users} label="User Registry" sub="Provision & Manage Personnel" onClick={onNavigateToUsers} badge={systemStats?.pendingCount > 0 ? `${systemStats.pendingCount} PENDING` : undefined} />
                    <ModuleButton icon={ShieldAlert} label="Revocation Archive" sub="Identity Traceability" onClick={onNavigateToTerminated} />
                </div>
            </div>
            <div className="space-y-6">
                <SectionHeader icon={Database} title="System Core" />
                <div className="space-y-3">
                    <ModuleButton icon={Database} label="Table Inspector" sub="Direct DB Access" isLocked={!isSuperAdmin} />
                    <ModuleButton icon={Cpu} label="System Engine" sub="API & Env Variables" isLocked={!isSuperAdmin} />
                </div>
            </div>
            <div className="space-y-6">
                <SectionHeader icon={Lock} title="Security & Compliance" />
                <div className="space-y-3">
                    <ModuleButton icon={History} label="Security Audit" sub="Full Access Logs" onClick={onNavigateToLogs} />
                    <ModuleButton icon={Trash2} label="Data Purge" sub="System Factory Reset" isLocked={!isSuperAdmin} />
                </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const SectionHeader: React.FC<{ icon: any, title: string }> = ({ icon: Icon, title }) => (
    <div className="flex items-center gap-3 px-2">
        <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-500 flex items-center justify-center"><Icon size={16} /></div>
        <h3 className="text-[11px] font-black text-slate-900 uppercase tracking-[0.3em]">{title}</h3>
    </div>
);

const ModuleButton: React.FC<{ icon: any, label: string, sub: string, badge?: string, isLocked?: boolean, onClick?: () => void }> = ({ icon: Icon, label, sub, badge, isLocked, onClick }) => (
    <button disabled={isLocked} onClick={onClick} className={`w-full group text-left p-5 rounded-[1.8rem] border-2 transition-all flex items-center gap-5 ${isLocked ? 'bg-slate-50 border-slate-100 opacity-50 cursor-not-allowed' : 'bg-white border-slate-50 hover:border-indigo-100 active:scale-[0.98]'}`}>
        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all shadow-inner ${isLocked ? 'bg-slate-200 text-slate-400' : 'bg-slate-50 text-slate-400 group-hover:bg-indigo-600 group-hover:text-white'}`}><Icon size={20} /></div>
        <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-0.5">
                <span className="text-sm font-black text-slate-800 uppercase tracking-tight truncate">{label}</span>
                {badge && <span className={`text-[8px] font-black px-1.5 py-0.5 rounded-full tracking-widest ${badge.includes('PENDING') ? 'bg-rose-500' : 'bg-emerald-500'} text-white`}>{badge}</span>}
            </div>
            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest truncate">{isLocked ? 'Restricted' : sub}</p>
        </div>
        {!isLocked && <ChevronRight size={16} className="text-slate-200 group-hover:text-indigo-400 transition-all" />}
    </button>
);

const StatCard: React.FC<{ label: string, value: string }> = ({ label, value }) => (
    <div className="bg-slate-50/50 rounded-[2rem] p-6 border-2 border-transparent hover:border-indigo-500/10 transition-all">
        <span className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">{label}</span>
        <span className="text-lg font-black text-slate-800 tracking-tighter uppercase">{value}</span>
    </div>
);
