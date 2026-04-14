import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Edit2, Trash2, X, Check, Package, Tag } from 'lucide-react';
import { usePOS } from '@/context/POSContext';
import { Product } from '@/types/pos';
import { formatCurrency } from '@/lib/utils';
import Navbar from './Navbar';

type SortKey = 'name' | 'price' | 'stock';

interface ProductFormProps {
  initial?: Partial<Product>;
  businessId: string;
  categories: string[];
  onSave: (data: Omit<Product, 'id'>) => void;
  onClose: () => void;
}

function ProductDrawer({ initial, businessId, categories, onSave, onClose }: ProductFormProps) {
  const [form, setForm] = useState({
    name: initial?.name || '',
    price: String(initial?.price || ''),
    category: initial?.category || categories[0] || '',
    stock: String(initial?.stock || ''),
    image: initial?.image || '',
    status: (initial?.status || 'active') as 'active' | 'inactive',
    businessId,
    description: initial?.description || '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.name.trim()) errs.name = 'Nama tidak boleh kosong';
    if (!form.price || Number(form.price) <= 0) errs.price = 'Harga harus lebih dari 0';
    if (!form.category) errs.category = 'Kategori wajib dipilih';
    if (form.stock === '' || Number(form.stock) < 0) errs.stock = 'Stok tidak valid';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    onSave({
      name: form.name.trim(),
      price: Number(form.price),
      category: form.category,
      stock: Number(form.stock),
      image: form.image || `https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=300&q=70`,
      status: form.status,
      businessId: form.businessId,
      description: form.description,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="flex-1"
        style={{ backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
        onClick={onClose}
      />
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className="w-full max-w-md flex flex-col h-full overflow-hidden"
        style={{ backgroundColor: '#1A1D27', borderLeft: '1px solid #2A2D3E' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5" style={{ borderBottom: '1px solid #2A2D3E' }}>
          <h2 className="font-bold text-lg" style={{ fontFamily: 'Syne, sans-serif', color: '#E8EAF0' }}>
            {initial?.name ? 'Edit Produk' : 'Tambah Produk'}
          </h2>
          <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#2A2D3E', color: '#6B7280' }}>
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5 scrollbar-thin">
          {/* Image preview */}
          {form.image && (
            <div className="w-full h-40 rounded-xl overflow-hidden">
              <img src={form.image} alt="preview" className="w-full h-full object-cover" />
            </div>
          )}

          {[
            { key: 'name', label: 'Nama Produk', type: 'text', placeholder: 'Contoh: Kopi Hitam' },
            { key: 'price', label: 'Harga (Rp)', type: 'number', placeholder: '15000' },
            { key: 'stock', label: 'Stok', type: 'number', placeholder: '100' },
            { key: 'image', label: 'URL Gambar', type: 'text', placeholder: 'https://...' },
            { key: 'description', label: 'Deskripsi (opsional)', type: 'text', placeholder: 'Deskripsi singkat...' },
          ].map(({ key, label, type, placeholder }) => (
            <div key={key}>
              <label className="block text-xs font-medium mb-2" style={{ color: '#6B7280' }}>{label}</label>
              <input
                type={type}
                value={(form as any)[key]}
                onChange={e => setForm(prev => ({ ...prev, [key]: e.target.value }))}
                placeholder={placeholder}
                className="w-full py-2.5 px-4 rounded-xl outline-none text-sm"
                style={{
                  backgroundColor: '#0F1117',
                  border: `1px solid ${errors[key] ? '#EF4444' : '#2A2D3E'}`,
                  color: '#E8EAF0',
                }}
              />
              {errors[key] && <p className="text-xs mt-1" style={{ color: '#EF4444' }}>{errors[key]}</p>}
            </div>
          ))}

          {/* Category */}
          <div>
            <label className="block text-xs font-medium mb-2" style={{ color: '#6B7280' }}>Kategori</label>
            <select
              value={form.category}
              onChange={e => setForm(prev => ({ ...prev, category: e.target.value }))}
              className="w-full py-2.5 px-4 rounded-xl outline-none text-sm"
              style={{
                backgroundColor: '#0F1117',
                border: `1px solid ${errors.category ? '#EF4444' : '#2A2D3E'}`,
                color: '#E8EAF0',
              }}
            >
              <option value="">Pilih kategori</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            {errors.category && <p className="text-xs mt-1" style={{ color: '#EF4444' }}>{errors.category}</p>}
          </div>

          {/* Status */}
          <div>
            <label className="block text-xs font-medium mb-2" style={{ color: '#6B7280' }}>Status</label>
            <div className="flex gap-3">
              {(['active', 'inactive'] as const).map(s => (
                <button
                  key={s}
                  onClick={() => setForm(prev => ({ ...prev, status: s }))}
                  className="flex-1 py-2.5 rounded-xl text-sm font-medium transition-all"
                  style={{
                    backgroundColor: form.status === s ? (s === 'active' ? 'rgba(0,201,167,0.15)' : 'rgba(239,68,68,0.15)') : '#0F1117',
                    border: `1px solid ${form.status === s ? (s === 'active' ? '#00C9A7' : '#EF4444') : '#2A2D3E'}`,
                    color: form.status === s ? (s === 'active' ? '#00C9A7' : '#EF4444') : '#6B7280',
                  }}
                >
                  {s === 'active' ? 'Aktif' : 'Nonaktif'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 pb-6 pt-4 flex gap-3" style={{ borderTop: '1px solid #2A2D3E' }}>
          <button
            onClick={onClose}
            className="flex-1 py-3 rounded-xl text-sm font-medium"
            style={{ backgroundColor: '#2A2D3E', color: '#6B7280' }}
          >
            Batal
          </button>
          <button
            onClick={handleSubmit}
            className="flex-1 py-3 rounded-xl text-sm font-bold"
            style={{ backgroundColor: '#F5A623', color: '#0F1117', boxShadow: '0 4px 15px rgba(245,166,35,0.3)' }}
          >
            Simpan
          </button>
        </div>
      </motion.div>
    </div>
  );
}

export default function ProductsScreen() {
  const { activeBusiness, products, categories, addProduct, updateProduct, deleteProduct, addCategory, deleteCategory, updateCategory } = usePOS();
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('name');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [newCatName, setNewCatName] = useState('');
  const [editCatId, setEditCatId] = useState<string | null>(null);
  const [editCatName, setEditCatName] = useState('');

  const bizProducts = products.filter(p => p.businessId === activeBusiness?.id);
  const bizCategories = categories.filter(c => c.businessId === activeBusiness?.id && c.name !== 'Semua');

  const filtered = bizProducts
    .filter(p => p.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      if (sortKey === 'name') return a.name.localeCompare(b.name);
      if (sortKey === 'price') return a.price - b.price;
      if (sortKey === 'stock') return a.stock - b.stock;
      return 0;
    });

  const handleSave = (data: Omit<Product, 'id'>) => {
    if (editProduct) {
      updateProduct(editProduct.id, data);
    } else {
      addProduct(data);
    }
    setDrawerOpen(false);
    setEditProduct(null);
  };

  const handleAddCategory = () => {
    if (!newCatName.trim()) return;
    addCategory(newCatName.trim(), activeBusiness?.id || '');
    setNewCatName('');
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#0F1117' }}>
      <Navbar />
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold" style={{ fontFamily: 'Syne, sans-serif', color: '#E8EAF0' }}>Kelola Produk</h1>
            <p className="text-sm mt-1" style={{ color: '#6B7280' }}>{bizProducts.length} produk terdaftar</p>
          </div>
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={() => { setEditProduct(null); setDrawerOpen(true); }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm"
            style={{ backgroundColor: '#F5A623', color: '#0F1117', boxShadow: '0 4px 15px rgba(245,166,35,0.3)' }}
          >
            <Plus className="w-4 h-4" />
            Tambah Produk
          </motion.button>
        </div>

        {/* Category Manager */}
        <div className="rounded-2xl p-5 mb-6" style={{ backgroundColor: '#1A1D27', border: '1px solid #2A2D3E' }}>
          <div className="flex items-center gap-2 mb-4">
            <Tag className="w-4 h-4" style={{ color: '#F5A623' }} />
            <h2 className="font-bold text-sm" style={{ fontFamily: 'Syne, sans-serif', color: '#E8EAF0' }}>Kategori</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {bizCategories.map(cat => (
              <div
                key={cat.id}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full"
                style={{ backgroundColor: '#0F1117', border: '1px solid #2A2D3E' }}
              >
                {editCatId === cat.id ? (
                  <input
                    value={editCatName}
                    onChange={e => setEditCatName(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter') { updateCategory(cat.id, editCatName); setEditCatId(null); }
                      if (e.key === 'Escape') setEditCatId(null);
                    }}
                    className="bg-transparent outline-none text-xs w-24"
                    style={{ color: '#E8EAF0' }}
                    autoFocus
                  />
                ) : (
                  <span className="text-xs" style={{ color: '#E8EAF0' }}>{cat.name}</span>
                )}
                <button
                  onClick={() => { setEditCatId(cat.id); setEditCatName(cat.name); }}
                  className="transition-colors"
                  style={{ color: '#6B7280' }}
                >
                  <Edit2 className="w-3 h-3" />
                </button>
                <button
                  onClick={() => deleteCategory(cat.id)}
                  className="transition-colors"
                  style={{ color: '#6B7280' }}
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
            <div className="flex items-center gap-1">
              <input
                value={newCatName}
                onChange={e => setNewCatName(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleAddCategory()}
                placeholder="+ Kategori baru"
                className="py-1.5 px-3 rounded-full outline-none text-xs"
                style={{ backgroundColor: '#0F1117', border: '1px dashed #2A2D3E', color: '#6B7280' }}
              />
              {newCatName && (
                <button onClick={handleAddCategory} className="w-6 h-6 rounded-full flex items-center justify-center" style={{ backgroundColor: '#F5A623', color: '#0F1117' }}>
                  <Check className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="flex items-center gap-4 mb-5">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: '#6B7280' }} />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Cari produk..."
              className="w-full py-2.5 pl-10 pr-4 rounded-xl outline-none text-sm"
              style={{ backgroundColor: '#1A1D27', border: '1px solid #2A2D3E', color: '#E8EAF0' }}
            />
          </div>
          <select
            value={sortKey}
            onChange={e => setSortKey(e.target.value as SortKey)}
            className="py-2.5 px-4 rounded-xl outline-none text-sm"
            style={{ backgroundColor: '#1A1D27', border: '1px solid #2A2D3E', color: '#6B7280' }}
          >
            <option value="name">Urutkan: Nama</option>
            <option value="price">Urutkan: Harga</option>
            <option value="stock">Urutkan: Stok</option>
          </select>
        </div>

        {/* Table */}
        <div className="rounded-2xl overflow-hidden" style={{ backgroundColor: '#1A1D27', border: '1px solid #2A2D3E' }}>
          <table className="w-full">
            <thead>
              <tr style={{ borderBottom: '1px solid #2A2D3E' }}>
                {['Produk', 'Kategori', 'Harga', 'Stok', 'Status', ''].map(h => (
                  <th key={h} className="text-left px-5 py-4 text-xs font-medium" style={{ color: '#6B7280' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              <AnimatePresence>
                {filtered.map((product, i) => (
                  <motion.tr
                    key={product.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ delay: i * 0.03 }}
                    className="group"
                    style={{ borderBottom: '1px solid #2A2D3E' }}
                    onMouseEnter={e => (e.currentTarget.style.backgroundColor = 'rgba(42,45,62,0.5)')}
                    onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <img src={product.image} alt={product.name} className="w-10 h-10 rounded-lg object-cover flex-shrink-0" />
                        <span className="text-sm font-medium" style={{ color: '#E8EAF0' }}>{product.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className="px-2.5 py-1 rounded-full text-xs" style={{ backgroundColor: 'rgba(245,166,35,0.1)', color: '#F5A623' }}>
                        {product.category}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-sm" style={{ fontFamily: 'JetBrains Mono', color: '#E8EAF0' }}>
                      {formatCurrency(product.price)}
                    </td>
                    <td className="px-5 py-4 text-sm" style={{ color: product.stock < 10 ? '#EF4444' : '#E8EAF0' }}>
                      {product.stock}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className="px-2.5 py-1 rounded-full text-xs font-medium"
                        style={{
                          backgroundColor: product.status === 'active' ? 'rgba(0,201,167,0.1)' : 'rgba(239,68,68,0.1)',
                          color: product.status === 'active' ? '#00C9A7' : '#EF4444',
                        }}
                      >
                        {product.status === 'active' ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => { setEditProduct(product); setDrawerOpen(true); }}
                          className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors"
                          style={{ backgroundColor: 'rgba(245,166,35,0.1)', color: '#F5A623' }}
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => deleteProduct(product.id)}
                          className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors"
                          style={{ backgroundColor: 'rgba(239,68,68,0.1)', color: '#EF4444' }}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>

          {filtered.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16" style={{ color: '#6B7280' }}>
              <Package className="w-10 h-10 mb-3 opacity-30" />
              <p className="text-sm">Belum ada produk</p>
            </div>
          )}
        </div>
      </div>

      {/* Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <ProductDrawer
            initial={editProduct || undefined}
            businessId={activeBusiness?.id || ''}
            categories={bizCategories.map(c => c.name)}
            onSave={handleSave}
            onClose={() => { setDrawerOpen(false); setEditProduct(null); }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
