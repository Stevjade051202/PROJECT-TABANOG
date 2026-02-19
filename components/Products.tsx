
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Search, 
  Share, 
  Plus, 
  Star, 
  BookOpen, 
  ChevronUp, 
  ArrowLeft,
  ChevronRight,
  Image as ImageIcon,
  Package,
  Camera,
  Crown,
  Zap,
  Leaf,
  Filter,
  X,
  Trash2,
  ChevronLeft,
  Lock,
  Loader2,
  AlertTriangle,
  Scan,
  ArrowUpDown
} from 'lucide-react';
import { backend } from '../lib/backend.ts';
import { Product, UserRole } from '../types';
import { NewProduct } from './NewProduct.tsx';

const formatPrice = (price: number) => {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    minimumFractionDigits: 2
  }).format(price).replace('PHP', '\u20b1');
};

interface ProductsProps {
  onBack?: () => void;
  userRole?: UserRole;
  sessionUser?: any;
}

export const Products: React.FC<ProductsProps> = ({ onBack, userRole, sessionUser }) => {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const canEdit = useMemo(() => {
    if (userRole === 'super-admin' || userRole === 'admin') return true;
    return sessionUser?.permissions?.canManageInventory === true;
  }, [userRole, sessionUser]);

  const fetchProducts = async () => {
    setIsLoading(true);
    try {
      const data = await backend.getProducts();
      setProducts(data);
    } catch (err) {
      console.error("Failed to fetch products:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleSaveProduct = async (product: Product) => {
    if (!canEdit) return;
    await backend.saveProduct(product);
    await fetchProducts();
    setSelectedProduct(null);
    setIsCreating(false);
  };

  const handleDeleteProduct = async (id: string) => {
    if (!canEdit) return;
    try {
      await backend.deleteProduct(id);
      await fetchProducts();
      setSelectedProduct(null);
    } catch (err) {
      alert("Failed to delete product from inventory.");
    }
  };

  const handleToggleCatalog = async (id: string, currentStatus: boolean) => {
    if (!canEdit) return;
    const product = products.find(p => p.id === id);
    if (product) {
      setProducts(prev => prev.map(p => p.id === id ? { ...p, inCatalog: !currentStatus } : p));
    }
  };

  if (isCreating) {
    return <NewProduct onBack={() => setIsCreating(false)} onProductCreated={fetchProducts} />;
  }

  if (selectedProduct) {
    return (
      <ProductDetail 
        product={selectedProduct} 
        onBack={() => setSelectedProduct(null)} 
        onSave={handleSaveProduct} 
        onDelete={handleDeleteProduct}
        canEdit={canEdit} 
      />
    );
  }

  return (
    <ProductList 
      products={products} 
      onSelectProduct={setSelectedProduct} 
      onAddProduct={() => setIsCreating(true)}
      isLoading={isLoading} 
      onBack={onBack}
      canEdit={canEdit}
      onToggleCatalog={handleToggleCatalog}
      sessionUser={sessionUser}
    />
  );
};

interface ProductListProps {
  products: Product[];
  onSelectProduct: (product: Product) => void;
  onAddProduct: () => void;
  isLoading: boolean;
  onBack?: () => void;
  canEdit: boolean;
  onToggleCatalog: (id: string, current: boolean) => void;
  sessionUser?: any;
}

const ProductList: React.FC<ProductListProps> = ({ products, onSelectProduct, onAddProduct, isLoading, onBack, canEdit, onToggleCatalog, sessionUser }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredProducts = useMemo(() => {
    return products.filter(p => 
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      (p.code && p.code.includes(searchTerm))
    );
  }, [products, searchTerm]);

  const stats = useMemo(() => {
    const totalVal = products.reduce((acc, p) => acc + (p.price * p.stock), 0);
    const costVal = totalVal * 0.7;
    const profitVal = totalVal - costVal;
    const lowStock = products.filter(p => p.stock > 0 && p.stock <= 10).length;
    const outOfStock = products.filter(p => p.stock === 0).length;
    const totalStockCount = products.reduce((acc, p) => acc + p.stock, 0);

    return { totalVal, costVal, profitVal, lowStock, outOfStock, totalStockCount };
  }, [products]);

  return (
    <div className="flex flex-col h-full bg-[#f9fafb] overflow-hidden">
      
      {/* Dynamic Header */}
      <div className="bg-white px-4 lg:px-6 py-4 lg:py-5 flex items-center justify-between border-b border-gray-100">
        <div className="flex items-center gap-3 lg:gap-4">
           <h1 className="text-xl lg:text-2xl font-bold text-[#2d3748]">Items</h1>
           <span className="hidden sm:inline text-[13px] text-gray-400 font-medium mt-1">{products.length} registered</span>
        </div>
        <div className="flex items-center gap-4 lg:gap-6">
           <button className="hidden sm:flex items-center gap-1.5 text-gray-400 hover:text-gray-800 text-[13px] font-medium transition-colors"><HelpCircleIcon size={18} /> Help</button>
           <div className="flex items-center gap-3 sm:border-l border-gray-100 sm:pl-6">
              <div className="w-8 h-8 lg:w-9 lg:h-9 rounded-full bg-[#4a5568] text-white flex items-center justify-center font-bold text-[10px] lg:text-[11px] uppercase">{sessionUser?.initials || 'LM'}</div>
              <div className="hidden lg:flex flex-col">
                 <span className="text-[13px] font-bold text-gray-800 leading-none">{sessionUser?.name || 'Staff User'} <ChevronDownIcon size={12} className="inline ml-0.5" /></span>
                 <span className="text-[10px] text-gray-400">{sessionUser?.email || 'staff@easycebu.com'}</span>
              </div>
           </div>
        </div>
      </div>

      {/* Search & Action Bar */}
      <div className="bg-white px-4 lg:px-6 py-4 flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 lg:gap-4">
          <div className="flex-1 bg-white border border-gray-200 rounded-lg px-4 py-2.5 flex items-center gap-3 shadow-sm focus-within:ring-2 focus-within:ring-emerald-500/10 transition-all">
            <Search className="text-gray-300 flex-shrink-0" size={18} />
            <input 
              type="text" placeholder="Item or code" 
              value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-transparent text-gray-800 text-[13px] outline-none placeholder-gray-300 font-medium"
            />
          </div>
          <div className="flex items-center gap-3">
            <button className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-2.5 bg-white border border-gray-200 rounded-lg text-[13px] font-medium text-gray-600 hover:bg-gray-50 shadow-sm transition-colors">
              <Filter size={18} className="text-gray-300" /> Filter
            </button>
            <div className="p-2.5 bg-white border border-gray-200 rounded-lg shadow-sm text-gray-400 cursor-pointer">
               <Scan size={20} />
            </div>
          </div>
        </div>

        {/* Analytical Summary Strip - Made responsive grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 lg:gap-6 bg-[#f9fafb] p-4 rounded-xl border border-gray-100 overflow-x-auto no-scrollbar">
           <StatItem label="Total in stock" value={formatPrice(stats.totalVal)} />
           <StatItem label="Cost of stock" value={formatPrice(stats.costVal)} />
           <StatItem label="Projected profit" value={formatPrice(stats.profitVal)} />
           <StatItem label="Low in stock" value={stats.lowStock} iconColor="text-orange-400" isCircle />
           <StatItem label="Out of stock" value={stats.outOfStock} iconColor="text-rose-500" isCircle />
           <StatItem label="in stock" value={stats.totalStockCount} />
        </div>
      </div>

      {/* Product Table Header - Added horizontal overflow */}
      <div className="flex-1 overflow-x-auto custom-scrollbar bg-[#f9fafb]">
        <div className="min-w-[700px] lg:min-w-0">
          <table className="w-full border-collapse">
            <thead className="sticky top-0 bg-[#f9fafb] z-20">
              <tr className="text-left text-[11px] font-bold text-gray-400 uppercase tracking-widest border-b border-gray-200">
                 <th className="px-4 lg:px-6 py-4 w-12"><Star size={14} className="mx-auto" /></th>
                 <th className="px-4 lg:px-6 py-4">
                    <div className="flex items-center gap-1 cursor-pointer hover:text-gray-600">
                      Products <ArrowUpDown size={12} />
                    </div>
                 </th>
                 <th className="hidden lg:table-cell px-6 py-4">Category</th>
                 <th className="px-4 lg:px-6 py-4">
                    <div className="flex items-center gap-1 cursor-pointer hover:text-gray-600">
                      Stock <ArrowUpDown size={12} />
                    </div>
                 </th>
                 <th className="px-4 lg:px-6 py-4">Price</th>
                 <th className="px-4 lg:px-6 py-4">Catalog</th>
                 <th className="px-4 lg:px-6 py-4 w-12"></th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="py-20 text-center">
                     <Loader2 size={32} className="animate-spin text-emerald-500 mx-auto opacity-40" />
                  </td>
                </tr>
              ) : filteredProducts.map((p) => (
                <tr 
                  key={p.id} 
                  onClick={() => onSelectProduct(p)}
                  className="hover:bg-gray-50 transition-colors cursor-pointer group"
                >
                  <td className="px-4 lg:px-6 py-4 text-center">
                    {p.isStarred ? <Star size={16} fill="#fbbf24" className="text-[#fbbf24] mx-auto" /> : <Star size={16} className="text-gray-200 group-hover:text-gray-300 mx-auto" />}
                  </td>
                  <td className="px-4 lg:px-6 py-4">
                     <div className="flex items-center gap-3 lg:gap-4">
                        <div className={`w-10 h-10 rounded border border-gray-100 flex-shrink-0 flex items-center justify-center overflow-hidden ${p.imageColor || 'bg-gray-50'}`}>
                           {p.imageUrl ? <img src={p.imageUrl} className="w-full h-full object-cover" /> : <ImageIcon size={16} className="text-gray-300" />}
                        </div>
                        <div className="flex flex-col min-w-0">
                           <span className="text-[13px] font-bold text-gray-800 line-clamp-1">{p.name}</span>
                           <span className="text-[11px] text-gray-400">Code: {p.code || '---'}</span>
                        </div>
                     </div>
                  </td>
                  <td className="hidden lg:table-cell px-6 py-4 text-[13px] text-gray-500">{p.category || 'Uncategorized'}</td>
                  <td className={`px-4 lg:px-6 py-4 text-[13px] font-bold ${p.stock === 0 ? 'text-rose-500' : 'text-gray-600'}`}>
                     {p.stock}
                  </td>
                  <td className="px-4 lg:px-6 py-4 text-[13px] font-bold text-gray-800">{formatPrice(p.price)}</td>
                  <td className="px-4 lg:px-6 py-4">
                     <div className="flex items-center gap-2" onClick={(e) => { e.stopPropagation(); onToggleCatalog(p.id, !!(p as any).inCatalog); }}>
                        <div className={`w-9 h-4 rounded-full relative transition-colors ${ (p as any).inCatalog !== false ? 'bg-emerald-500' : 'bg-gray-200'}`}>
                           <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-transform ${ (p as any).inCatalog !== false ? 'right-0.5' : 'left-0.5'}`} />
                        </div>
                        <span className={`hidden sm:inline text-[11px] font-bold ${(p as any).inCatalog !== false ? 'text-emerald-500' : 'text-gray-400'}`}>
                          {(p as any).inCatalog !== false ? 'Yes' : 'No'}
                        </span>
                     </div>
                  </td>
                  <td className="px-4 lg:px-6 py-4 text-right">
                     <button 
                       className="text-gray-300 hover:text-rose-500 p-2 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-all"
                       onClick={(e) => { e.stopPropagation(); }}
                     >
                       <Trash2 size={16} />
                     </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Floating Add Button */}
      {canEdit && (
        <button 
          onClick={onAddProduct}
          className="fixed bottom-6 lg:bottom-10 right-6 lg:right-10 w-14 h-14 lg:w-16 lg:h-16 bg-emerald-500 text-white rounded-full shadow-2xl flex items-center justify-center hover:bg-emerald-600 hover:scale-110 active:scale-95 transition-all z-40"
        >
           <Plus size={32} />
        </button>
      )}
    </div>
  );
};

const StatItem = ({ label, value, iconColor, isCircle }: { label: string, value: string | number, iconColor?: string, isCircle?: boolean }) => (
  <div className="flex flex-col min-w-0">
    <div className="flex items-center gap-1.5 mb-1">
       {isCircle && <div className={`w-2 h-2 rounded-full flex-shrink-0 ${iconColor || 'bg-gray-300'}`} />}
       <span className="text-[10px] font-bold text-gray-500 uppercase tracking-tight truncate">{label}</span>
    </div>
    <span className="text-[12px] lg:text-[13px] font-black text-gray-800 tracking-tight truncate">{value}</span>
  </div>
);

const HelpCircleIcon = ({ size, className }: { size: number, className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/>
  </svg>
);

const ChevronDownIcon = ({ size, className }: { size: number, className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M6 9l6 6 6-6"/>
  </svg>
);

interface ProductDetailProps {
  product: Product;
  onBack: () => void;
  onSave: (p: Product) => void;
  onDelete: (id: string) => void;
  canEdit: boolean;
}

const ProductDetail: React.FC<ProductDetailProps> = ({ product, onBack, onSave, onDelete, canEdit }) => {
  const [editedProduct, setEditedProduct] = useState(product);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showDeleteConfirm, setSelectedDeleteConfirm] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!canEdit) return;
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditedProduct({ ...editedProduct, imageUrl: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    if (!canEdit) return;
    setIsProcessing(true);
    try {
      await onSave(editedProduct);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDelete = async () => {
    if (!canEdit) return;
    setIsProcessing(true);
    try {
      await onDelete(product.id);
    } finally {
      setIsProcessing(false);
      setSelectedDeleteConfirm(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-hidden relative">
      <input 
        type="file" 
        ref={fileInputRef} 
        className="hidden" 
        accept="image/*" 
        onChange={handleFileChange} 
      />

      <div className="bg-white px-4 lg:px-6 py-4 lg:py-5 flex items-center justify-between border-b border-slate-100 sticky top-0 z-30 shadow-sm">
        <div className="flex items-center gap-2 lg:gap-4 overflow-hidden">
          <button onClick={onBack} className="text-slate-400 hover:text-slate-800 p-2 active:scale-90 transition-all flex-shrink-0">
            <ArrowLeft size={24} />
          </button>
          <div className="flex flex-col min-w-0">
             <h1 className="text-lg lg:text-xl font-black text-slate-800 truncate uppercase tracking-tighter leading-none">{editedProduct.name}</h1>
             <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-1">Product Details</p>
          </div>
        </div>
        {canEdit && (
          <button 
            onClick={() => setSelectedDeleteConfirm(true)}
            className="text-slate-300 hover:text-rose-500 p-2 transition-colors flex-shrink-0"
          >
            <Trash2 size={20} />
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar">
        <div className="max-w-2xl mx-auto p-4 lg:p-8 space-y-8 lg:space-y-12 pb-32">
           <div className="flex justify-center">
              <div 
                onClick={() => canEdit && fileInputRef.current?.click()}
                className={`w-40 h-40 lg:w-48 lg:h-48 ${product.imageColor || 'bg-slate-100'} rounded-[2rem] lg:rounded-[2.5rem] shadow-2xl flex items-center justify-center border-4 lg:border-8 border-white relative overflow-hidden group transition-all ${canEdit ? 'cursor-pointer active:scale-95' : 'cursor-default'}`}
              >
                  {editedProduct.imageUrl ? (
                      <img src={editedProduct.imageUrl} className="w-full h-full object-cover" alt="Preview" />
                  ) : (
                      <ImageIcon size={64} className="text-black/10" />
                  )}
                  {canEdit && (
                    <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <Camera size={32} className="text-white" />
                    </div>
                  )}
              </div>
           </div>

           <div className={`bg-white p-6 lg:p-10 rounded-[2rem] lg:rounded-[3rem] shadow-xl border border-slate-100 space-y-8 lg:space-y-10 ${!canEdit ? 'opacity-80' : ''}`}>
              <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em] px-1">Display Name</label>
                  <input 
                    readOnly={!canEdit}
                    type="text" 
                    value={editedProduct.name} 
                    onChange={e => setEditedProduct({...editedProduct, name: e.target.value})} 
                    className={`w-full bg-slate-50 border-2 border-slate-100 rounded-xl lg:rounded-2xl px-5 lg:px-6 py-4 lg:py-5 text-slate-800 font-black outline-none transition-all uppercase placeholder-slate-200 tracking-tight ${canEdit ? 'focus:bg-white focus:border-emerald-500' : 'cursor-default'}`} 
                    placeholder="ENTER ITEM NAME"
                  />
              </div>

              <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em] px-1">Current Category</label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                     {[
                       { id: 'SIGNATURE', icon: Crown },
                       { id: 'EASY PRO', icon: Zap },
                       { id: 'EASY', icon: Leaf }
                     ].map(t => (
                       <button 
                        key={t.id}
                        type="button"
                        disabled={!canEdit}
                        onClick={() => setEditedProduct({...editedProduct, tier: t.id as any, category: t.id})}
                        className={`flex items-center sm:flex-col sm:items-center gap-3 p-4 sm:p-5 rounded-2xl lg:rounded-3xl border-2 transition-all ${
                          (editedProduct.tier === t.id || editedProduct.category === t.id)
                            ? 'bg-emerald-50 border-emerald-500 text-emerald-700 shadow-md' 
                            : 'bg-white border-slate-100 text-slate-300 hover:border-slate-200'
                        } ${canEdit ? 'active:scale-95' : 'cursor-default opacity-80'}`}
                       >
                         <t.icon size={24} className="flex-shrink-0" />
                         <span className="text-[9px] font-black uppercase tracking-widest">{t.id}</span>
                       </button>
                     ))}
                  </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 lg:gap-8">
                <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em] px-1">Sale Price</label>
                    <div className="relative">
                      <span className="absolute left-6 top-1/2 -translate-y-1/2 font-black text-slate-300 text-lg">₱</span>
                      <input 
                        readOnly={!canEdit}
                        type="number" 
                        value={editedProduct.price} 
                        onChange={e => setEditedProduct({...editedProduct, price: parseFloat(e.target.value) || 0})} 
                        className={`w-full bg-slate-50 border-2 border-slate-100 rounded-xl lg:rounded-2xl pl-12 pr-6 py-4 lg:py-5 text-slate-800 text-lg font-black outline-none transition-all ${canEdit ? 'focus:bg-white focus:border-emerald-500' : 'cursor-default'}`} 
                      />
                    </div>
                </div>
                <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em] px-1">Stock Level</label>
                    <div className="relative">
                      <Package className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300" size={20} />
                      <input 
                        readOnly={!canEdit}
                        type="number" 
                        value={editedProduct.stock} 
                        onChange={e => setEditedProduct({...editedProduct, stock: parseInt(e.target.value) || 0})} 
                        className={`w-full bg-slate-50 border-2 border-slate-100 rounded-xl lg:rounded-2xl pl-14 pr-6 py-4 lg:py-5 text-slate-800 text-lg font-black outline-none transition-all ${canEdit ? 'focus:bg-white focus:border-emerald-500' : 'cursor-default'}`} 
                      />
                    </div>
                </div>
              </div>
           </div>
        </div>
      </div>

      <div className="p-4 lg:p-8 bg-white border-t border-slate-100 shadow-[0_-10px_40px_rgba(0,0,0,0.05)] sticky bottom-0 z-30">
          {canEdit ? (
            <button 
              disabled={isProcessing}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black py-5 lg:py-6 rounded-2xl lg:rounded-[1.8rem] text-xs shadow-2xl shadow-emerald-500/30 transition-all uppercase tracking-[0.3em] active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-3" 
              onClick={handleSave}
            >
              {isProcessing ? <Loader2 size={18} className="animate-spin" /> : 'Update Catalog Entry'}
            </button>
          ) : (
            <div className="w-full bg-slate-100 text-slate-400 font-black py-5 lg:py-6 rounded-2xl lg:rounded-[1.8rem] text-xs flex items-center justify-center gap-3 uppercase tracking-[0.3em] cursor-default">
              <Lock size={16} /> Restricted Authorization
            </div>
          )}
      </div>

      {showDeleteConfirm && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 animate-in fade-in duration-300">
           <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-md" onClick={() => !isProcessing && setSelectedDeleteConfirm(false)} />
           <div className="relative w-full max-sm bg-white rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-500">
              <div className="bg-rose-600 p-8 text-white text-center">
                 <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-white/30">
                    <AlertTriangle size={32} />
                 </div>
                 <h2 className="text-xl font-bold uppercase tracking-tight">Delete Product?</h2>
                 <p className="text-xs text-rose-100 font-medium mt-2 leading-relaxed px-4">Identity of <strong>{product.name}</strong> will be permanently removed from inventory catalog.</p>
              </div>
              <div className="p-8 flex flex-col gap-3">
                 <button 
                  disabled={isProcessing}
                  onClick={handleDelete}
                  className="w-full bg-rose-600 text-white font-black py-4 rounded-xl hover:bg-rose-700 transition-all flex items-center justify-center gap-2 text-xs uppercase tracking-widest active:scale-95 disabled:opacity-50"
                 >
                   {isProcessing ? <Loader2 size={16} className="animate-spin" /> : 'Confirm Deletion'}
                 </button>
                 <button 
                  disabled={isProcessing}
                  onClick={() => setSelectedDeleteConfirm(false)}
                  className="w-full bg-slate-50 text-slate-400 font-black py-4 rounded-xl hover:bg-slate-100 transition-all text-xs uppercase tracking-widest"
                 >
                   Cancel
                 </button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};
