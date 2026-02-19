
import React, { useState, useMemo, useEffect } from 'react';
import { 
  Search, 
  Plus, 
  ChevronRight, 
  ChevronLeft, 
  User as UserIcon, 
  X,
  UserPlus,
  Loader2,
  CheckCircle2,
  ShieldCheck,
  Lock,
  Edit2,
  Trash2,
  ShieldAlert,
  UserCog,
  Crown,
  Eye,
  EyeOff,
  UserRoundCheck,
  UserX,
  Shield,
  LayoutGrid,
  ShoppingBag,
  Users as UsersIcon,
  UserCheck,
  UserPlus2
} from 'lucide-react';
import { backend } from '../lib/backend.ts';
import { UserRole } from '../types.ts';

interface UsersProps {
  userRole: UserRole;
  onAccountDeleted?: () => void;
}

export const Users: React.FC<UsersProps> = ({ userRole, onAccountDeleted }) => {
  const [users, setUsers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'ALL' | 'PENDING'>('ALL');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [toast, setToast] = useState<{ show: boolean, name: string, message: string } | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [userUsername, setUserUsername] = useState('');
  const [userRoleSelection, setUserRoleSelection] = useState<UserRole | 'cashier' | 'inventory'>('staff');
  const [forcedPassword, setForcedPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [permissions, setPermissions] = useState({
    canManageInventory: false,
    canManageOrders: true,
    canManageCustomers: true,
    canManageUsers: false
  });

  const isSuperAdmin = userRole === 'super-admin';
  const isAdmin = userRole === 'admin';

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const data = await backend.getUsers();
      setUsers(data);
    } catch (err) {
      console.error("Registry fetch error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { 
    fetchUsers(); 
  }, []);

  const filteredUsers = useMemo(() => {
    let results = users.filter(u => 
      u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      (u.email && u.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (u.username && u.username.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    if (activeTab === 'PENDING') {
      results = results.filter(u => u.is_active === false);
    }

    return results.sort((a, b) => {
      if (a.role === 'super-admin') return -1;
      if (b.role === 'super-admin') return 1;
      return 0;
    });
  }, [users, searchTerm, activeTab]);

  const handleApproveUser = async (user: any) => {
    setIsProcessing(true);
    try {
      await backend.administrativeUpdateUser(user.id, { is_active: true });
      showToast(user.name, "User approved successfully!");
      fetchUsers();
    } catch (err: any) {
      alert(err.message || "Failed to approve user.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRejectUser = async (user: any) => {
    if (!window.confirm(`Are you sure you want to reject and delete ${user.name}?`)) return;
    setIsProcessing(true);
    try {
      await backend.deleteUser(user.id);
      showToast(user.name, "User rejected and removed.");
      fetchUsers();
    } catch (err: any) {
      alert(err.message || 'Termination failed');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSuperAdmin && !isAdmin) return;
    
    if (forcedPassword !== confirmPassword) {
      alert("Password confirmation does not match.");
      return;
    }

    setIsProcessing(true);
    try {
      // If creator is just Admin, force role to Staff
      const finalRole = isSuperAdmin ? userRoleSelection : 'staff';
      
      await backend.signup({
        name: userName,
        username: userUsername,
        email: userEmail,
        role: finalRole,
        password: forcedPassword,
        is_active: isActive,
        permissions: permissions
      });
      
      setShowCreateModal(false);
      resetForm();
      showToast(userName, "Account created successfully");
      fetchUsers();
    } catch (err: any) {
      alert(err.message || 'Failed to create account.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleEditUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;
    
    if (forcedPassword && forcedPassword !== confirmPassword) {
      alert("Password override mismatch.");
      return;
    }

    setIsProcessing(true);
    try {
      await backend.administrativeUpdateUser(selectedUser.id, {
        name: userName,
        email: userEmail,
        username: userUsername,
        role: userRoleSelection,
        is_active: isActive,
        password: forcedPassword.trim() ? forcedPassword : undefined,
        permissions: permissions
      });
      
      setShowEditModal(false);
      resetForm();
      showToast(userName, "Profile updated successfully");
      fetchUsers();
    } catch (err: any) {
      alert(err.message || 'Failed to update profile');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDeleteUser = async () => {
    if (!selectedUser) return;
    setIsProcessing(true);
    try {
      await backend.deleteUser(selectedUser.id);
      setShowDeleteConfirm(false);
      showToast(selectedUser.name, "User deleted.");
      fetchUsers();
    } catch (err: any) {
      alert(err.message || 'Termination failed');
    } finally {
      setIsProcessing(false);
    }
  };

  const resetForm = () => {
    setUserName(''); setUserEmail(''); setUserUsername(''); setUserRoleSelection('staff');
    setForcedPassword(''); setConfirmPassword(''); setIsActive(true);
    setPermissions({
      canManageInventory: false,
      canManageOrders: true,
      canManageCustomers: true,
      canManageUsers: false
    });
    setSelectedUser(null);
  };

  const openEditModal = (user: any) => {
    if (user.role === 'super-admin' && !isSuperAdmin) return; 
    setSelectedUser(user);
    setUserName(user.name);
    setUserEmail(user.email);
    setUserUsername(user.username);
    setUserRoleSelection(user.role);
    setIsActive(user.is_active !== false);
    setPermissions(user.permissions || {
        canManageInventory: false,
        canManageOrders: true,
        canManageCustomers: true,
        canManageUsers: false
    });
    setForcedPassword(''); setConfirmPassword('');
    setShowEditModal(true);
  };

  const togglePermission = (key: keyof typeof permissions) => {
    setPermissions(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const showToast = (name: string, message: string) => {
    setToast({ show: true, name, message });
    setTimeout(() => setToast(null), 5000);
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'Never';
    return new Date(dateString).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div className="flex flex-col h-full bg-[#f9fafb] overflow-hidden p-8">
      
      <div className="flex items-center gap-3 mb-6">
        <div className="w-5 h-5 bg-gradient-to-br from-indigo-500 to-slate-900 rounded flex items-center justify-center">
          <div className="w-2 h-2 bg-white rounded-full" />
        </div>
        <ChevronRight size={14} className="text-slate-300" />
        <span className="text-sm font-semibold text-slate-900">User registry</span>
      </div>

      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Personnel Governance</h1>
          <p className="text-slate-500 mt-1 text-sm">Full administrative authority over operational nodes.</p>
        </div>
        {(isSuperAdmin || isAdmin) && (
          <button 
            onClick={() => { resetForm(); setShowCreateModal(true); }}
            className="flex items-center gap-3 bg-emerald-600 text-white px-6 py-3 rounded-2xl text-sm font-black uppercase tracking-widest hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-500/20 active:scale-95 group"
          >
            <UserPlus2 size={20} className="group-hover:rotate-12 transition-transform" />
            Create Account
          </button>
        )}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col h-full overflow-hidden">
        <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100">
           <div className="flex items-center gap-4">
              <div className="relative w-full sm:w-80">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                  type="text" 
                  placeholder="Search registry..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg pl-10 pr-4 py-2 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-slate-900/5 focus:border-slate-400 transition-all"
                />
              </div>
              <div className="flex bg-slate-50 p-1 rounded-lg border border-slate-100">
                 <button 
                  onClick={() => setActiveTab('ALL')}
                  className={`px-4 py-1.5 text-[10px] font-black uppercase tracking-widest rounded-md transition-all ${activeTab === 'ALL' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400'}`}
                 >
                   All
                 </button>
                 <button 
                  onClick={() => setActiveTab('PENDING')}
                  className={`px-4 py-1.5 text-[10px] font-black uppercase tracking-widest rounded-md transition-all flex items-center gap-2 ${activeTab === 'PENDING' ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-400'}`}
                 >
                   Pending Approval
                   {users.filter(u => u.is_active === false).length > 0 && (
                     <span className="w-2 h-2 bg-rose-500 rounded-full animate-pulse" />
                   )}
                 </button>
              </div>
           </div>
        </div>

        <div className="flex-1 overflow-x-auto overflow-y-auto custom-scrollbar">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center h-64 gap-4">
              <Loader2 className="animate-spin text-slate-400" size={32} />
              <p className="text-sm font-medium text-slate-400">Accessing Super Admin Registry...</p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead className="sticky top-0 z-30">
                <tr className="bg-slate-50 text-slate-500 uppercase text-[11px] font-bold tracking-wider">
                  <th className="px-6 py-3">Team Member</th>
                  <th className="px-6 py-3">Role</th>
                  <th className="px-6 py-3">Capabilities</th>
                  <th className="px-6 py-3">Activity</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredUsers.map((user) => {
                  const isTargetSuperAdmin = user.role === 'super-admin';
                  const isPending = user.is_active === false;
                  const canEditThisUser = !isTargetSuperAdmin && (isSuperAdmin || isAdmin);

                  return (
                    <tr 
                      key={user.id} 
                      className={`transition-colors group ${isTargetSuperAdmin ? 'bg-indigo-50/50' : isPending ? 'bg-rose-50/20' : 'hover:bg-slate-50'}`}
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm border overflow-hidden ${isTargetSuperAdmin ? 'bg-indigo-600 text-white border-indigo-700 shadow-md' : 'bg-slate-100 text-slate-600 border-slate-200'}`}>
                            {user.initials}
                          </div>
                          <div className="flex flex-col">
                            <span className="text-sm font-bold text-slate-900 leading-tight flex items-center gap-1.5">
                                {user.name}
                                {isPending && <span className="text-[8px] font-black bg-rose-500 text-white px-1.5 py-0.5 rounded-full uppercase tracking-tighter">Pending Approval</span>}
                                {isTargetSuperAdmin && <Crown size={12} className="text-amber-500" />}
                            </span>
                            <span className="text-xs text-slate-500 mt-0.5">@{user.username} • {user.email}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest border ${
                          isTargetSuperAdmin ? 'bg-indigo-600 text-white border-indigo-700' : 
                          user.role === 'admin' ? 'bg-slate-800 text-white border-slate-900' : 'bg-slate-100 text-slate-500 border-slate-200'
                        }`}>
                          {user.role}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1.5">
                           {user.permissions?.canManageInventory && <CapabilityBadge icon={LayoutGrid} label="INV" />}
                           {user.permissions?.canManageOrders && <CapabilityBadge icon={ShoppingBag} label="ORD" />}
                           {user.permissions?.canManageUsers && <CapabilityBadge icon={UsersIcon} label="ADM" />}
                           {!user.permissions && <span className="text-[10px] text-slate-300 font-bold">Standard</span>}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="text-xs font-semibold text-slate-600">{formatDate(user.last_login)}</span>
                          <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">Added: {formatDate(user.created_at)}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                           {isPending && canEditThisUser && (
                             <div className="flex items-center gap-2">
                               <button 
                                 onClick={() => handleApproveUser(user)}
                                 className="flex items-center gap-2 bg-emerald-500 text-white px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-emerald-600 transition-all shadow-sm active:scale-95"
                               >
                                 <UserRoundCheck size={14} /> Approve User
                               </button>
                               <button 
                                 onClick={() => handleRejectUser(user)}
                                 className="flex items-center gap-2 bg-rose-50 text-rose-500 px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-rose-500 hover:text-white transition-all border border-rose-100 active:scale-95"
                               >
                                 <UserX size={14} /> Reject
                               </button>
                             </div>
                           )}
                           {canEditThisUser && !isPending && (
                             <>
                               <button onClick={() => openEditModal(user)} className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"><UserCog size={18} /></button>
                               <button onClick={() => { setSelectedUser(user); setShowDeleteConfirm(true); }} className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"><Trash2 size={18} /></button>
                             </>
                           )}
                           {isTargetSuperAdmin && (
                             <div className="flex items-center justify-end gap-2 text-slate-300">
                               <Lock size={14} className="opacity-50" />
                               <span className="text-[10px] font-black uppercase tracking-[0.2em] italic">ROOT NODE</span>
                             </div>
                           )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {(showCreateModal || showEditModal) && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 animate-in fade-in duration-300">
           {/* Fix: use a block for multiple statements in onClick */}
           <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => { if (!isProcessing) { setShowCreateModal(false); setShowEditModal(false); } }} />
           <div className="relative w-full max-w-2xl bg-white rounded-[2.5rem] shadow-2xl overflow-hidden border border-slate-100 animate-in zoom-in-95 duration-500 max-h-[90vh] flex flex-col">
              <div className="p-10 pb-4">
                 <div className="flex justify-between items-start mb-10">
                    <div className="flex items-center gap-4">
                       <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-xl ${showCreateModal ? 'bg-emerald-600' : 'bg-indigo-600'}`}>
                          {showCreateModal ? <UserPlus size={28} /> : <UserCog size={28} />}
                       </div>
                       <div>
                          <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">{showCreateModal ? 'Create Account' : 'Edit Profile'}</h2>
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Personnel Authorization Node</p>
                       </div>
                    </div>
                    <button onClick={() => { setShowCreateModal(false); setShowEditModal(false); }} className="text-slate-300 hover:text-slate-900 transition-colors p-2"><X size={28} /></button>
                 </div>
              </div>
              <div className="flex-1 overflow-y-auto px-10 pb-10 custom-scrollbar">
                 <form onSubmit={showCreateModal ? handleCreateUser : handleEditUser} className="space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                       <div className="space-y-1"><label className="text-[9px] font-black text-slate-400 uppercase tracking-widest px-1">Display Name</label><input required placeholder="Full Name" value={userName} onChange={e => setUserName(e.target.value)} className="w-full bg-slate-50 p-4 rounded-xl border-2 border-slate-100 outline-none focus:border-indigo-500 font-bold" /></div>
                       <div className="space-y-1"><label className="text-[9px] font-black text-slate-400 uppercase tracking-widest px-1">Email Identifier</label><input required type="email" placeholder="Email" value={userEmail} onChange={e => setUserEmail(e.target.value)} className="w-full bg-slate-50 p-4 rounded-xl border-2 border-slate-100 outline-none focus:border-indigo-500 font-bold" /></div>
                       <div className="space-y-1"><label className="text-[9px] font-black text-slate-400 uppercase tracking-widest px-1">System Username</label><input required placeholder="Username" value={userUsername} onChange={e => setUserUsername(e.target.value)} className="w-full bg-slate-50 p-4 rounded-xl border-2 border-slate-100 outline-none focus:border-indigo-500 font-bold" /></div>
                       <div className="space-y-1">
                         <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest px-1">Access Role</label>
                         <select 
                          disabled={!isSuperAdmin}
                          value={isSuperAdmin ? userRoleSelection : 'staff'} 
                          onChange={e => setUserRoleSelection(e.target.value as UserRole)} 
                          className={`w-full bg-slate-50 p-4 rounded-xl border-2 border-slate-100 outline-none focus:border-indigo-500 font-bold appearance-none ${!isSuperAdmin ? 'opacity-60 cursor-not-allowed' : ''}`}
                         >
                            <option value="staff">Staff (Default)</option>
                            {isSuperAdmin && <option value="sales">Sales</option>}
                            {isSuperAdmin && <option value="admin">Admin</option>}
                         </select>
                       </div>
                       <div className="space-y-1 col-span-1 md:col-span-1">
                          <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest px-1">{showEditModal ? 'Override Password (Optional)' : 'System Password'}</label>
                          <div className="relative"><input required={showCreateModal} type={showPassword ? "text" : "password"} placeholder="••••••••" value={forcedPassword} onChange={e => setForcedPassword(e.target.value)} className="w-full bg-slate-50 p-4 rounded-xl border-2 border-slate-100 outline-none focus:border-indigo-500 font-bold pr-12" /><button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-indigo-600 transition-colors">{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></div>
                       </div>
                       <div className="space-y-1 col-span-1 md:col-span-1"><label className="text-[9px] font-black text-slate-400 uppercase tracking-widest px-1">Confirm Password</label><input required={showCreateModal || !!forcedPassword} type={showPassword ? "text" : "password"} placeholder="••••••••" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} className="w-full bg-slate-50 p-4 rounded-xl border-2 border-slate-100 outline-none focus:border-indigo-500 font-bold" /></div>
                    </div>

                    <div className="space-y-4">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1 flex items-center gap-2">
                          <Shield size={12} className="text-indigo-500" />
                          Assign Permissions
                       </label>
                       <div className="grid grid-cols-2 gap-3">
                          <PermissionToggle icon={LayoutGrid} label="Manage Inventory" active={permissions.canManageInventory} onClick={() => togglePermission('canManageInventory')} />
                          <PermissionToggle icon={ShoppingBag} label="Manage Orders" active={permissions.canManageOrders} onClick={() => togglePermission('canManageOrders')} />
                          <PermissionToggle icon={UserIcon} label="Manage Customers" active={permissions.canManageCustomers} onClick={() => togglePermission('canManageCustomers')} />
                          <PermissionToggle icon={UsersIcon} label="Manage Users" active={permissions.canManageUsers} onClick={() => togglePermission('canManageUsers')} />
                       </div>
                    </div>

                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between">
                       <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Account Status</span>
                       <button type="button" onClick={() => setIsActive(!isActive)} className={`flex items-center gap-2 px-3 py-1 rounded-md text-[10px] font-black transition-all ${isActive ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'}`}>
                          {isActive ? 'ACTIVE (APPROVED)' : 'INACTIVE (PENDING)'}
                       </button>
                    </div>
                    <button type="submit" disabled={isProcessing} className="w-full bg-slate-900 text-white font-black py-5 rounded-[2rem] hover:bg-emerald-600 transition-all shadow-2xl active:scale-[0.98] text-[11px] uppercase tracking-[0.3em]">{isProcessing ? <Loader2 size={18} className="animate-spin mx-auto" /> : (showCreateModal ? 'Finalize Registration' : 'Update Profile')}</button>
                 </form>
              </div>
           </div>
        </div>
      )}

      {showDeleteConfirm && selectedUser && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-slate-900/80 backdrop-blur-md animate-in fade-in duration-300">
           <div className="relative w-full max-md bg-white rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-500">
              <div className="bg-rose-600 p-8 text-white text-center"><div className="w-20 h-20 bg-white/20 rounded-[1.8rem] flex items-center justify-center mx-auto mb-6 border-2 border-white/30 shadow-xl"><ShieldAlert size={40} /></div><h2 className="text-2xl font-black uppercase tracking-tight">Confirm Deletion?</h2><p className="text-xs font-bold text-rose-100 mt-2 uppercase tracking-widest leading-relaxed">Access for <span className="text-white underline">{selectedUser.name}</span> will be permanently removed.</p></div>
              <div className="p-10 flex flex-col gap-4">
                 <button onClick={handleDeleteUser} disabled={isProcessing} className="w-full bg-rose-600 text-white font-black py-5 rounded-2xl hover:bg-rose-700 transition-all shadow-xl active:scale-95 flex items-center justify-center gap-3 disabled:opacity-50">{isProcessing ? <Loader2 size={20} className="animate-spin" /> : <Trash2 size={20} />}<span className="text-[11px] uppercase tracking-[0.25em]">{isProcessing ? 'PROCESSING...' : 'CONFIRM DELETE'}</span></button>
                 <button onClick={() => setShowDeleteConfirm(false)} disabled={isProcessing} className="w-full bg-slate-50 text-slate-400 font-black py-5 rounded-2xl hover:bg-slate-100 transition-all text-[11px] uppercase tracking-[0.25em]">Cancel</button>
              </div>
           </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-[200] bg-slate-900 text-white px-8 py-4 rounded-2xl shadow-2xl flex items-center gap-4 animate-in slide-in-from-bottom-6 duration-500">
           <CheckCircle2 className="text-emerald-400" size={24} />
           <div className="flex flex-col"><span className="text-xs font-black uppercase tracking-widest">{toast.name}</span><span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{toast.message}</span></div>
        </div>
      )}
    </div>
  );
};

const CapabilityBadge: React.FC<{ icon: any, label: string }> = ({ icon: Icon, label }) => (
    <div className="bg-slate-50 border border-slate-100 text-slate-400 px-1.5 py-0.5 rounded flex items-center gap-1 group-hover:bg-indigo-50 group-hover:border-indigo-100 group-hover:text-indigo-500 transition-colors">
        <Icon size={10} />
        <span className="text-[8px] font-black uppercase tracking-tighter">{label}</span>
    </div>
);

const PermissionToggle: React.FC<{ icon: any, label: string, active: boolean, onClick: () => void }> = ({ icon: Icon, label, active, onClick }) => (
    <button type="button" onClick={onClick} className={`flex items-center gap-3 p-3 rounded-xl border-2 transition-all text-left ${active ? 'bg-indigo-50 border-indigo-500 text-indigo-700 shadow-sm' : 'bg-white border-slate-100 text-slate-400 hover:border-slate-200'}`}>
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${active ? 'bg-indigo-500 text-white' : 'bg-slate-100 text-slate-300'}`}>
            <Icon size={16} />
        </div>
        <div className="flex flex-col">
            <span className="text-[10px] font-black uppercase tracking-tight">{label}</span>
            <span className={`text-[8px] font-bold uppercase ${active ? 'text-indigo-400' : 'text-slate-300'}`}>{active ? 'Enabled' : 'Restricted'}</span>
        </div>
        {active && <UserCheck size={14} className="ml-auto" />}
    </button>
);
