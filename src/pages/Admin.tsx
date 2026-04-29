import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Package, Users, ShoppingBag, Plus, Trash2, Edit } from 'lucide-react';
import { Product } from '../contexts/CartContext';

export default function Admin() {
  const { user, token, login } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'products' | 'orders' | 'users'>('products');
  
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  
  // Product Form State
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({ name: '', price: '', description: '', isLimitedOffer: false, discount: 0, imageUrl: '', videoUrl: '' });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [formError, setFormError] = useState('');

  const [adminPassword, setAdminPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  useEffect(() => {
    if (user && user.role === 'admin') {
      fetchData();
    }
  }, [user]);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggingIn(true);
    setLoginError('');
    try {
      const res = await fetch('/api/auth/admin-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: adminPassword })
      });
      const data = await res.json();
      if (res.ok) {
        login(data.token, data.user);
      } else {
        setLoginError(data.error || 'Login failed');
      }
    } catch (err) {
      setLoginError('Server error');
    }
    setIsLoggingIn(false);
  };

  const fetchData = async () => {
    const headers = { 'Authorization': `Bearer ${token}` };
    
    // Fetch Products
    const pRes = await fetch('/api/products');
    setProducts(await pRes.json());
    
    // Fetch Orders
    const oRes = await fetch('/api/orders', { headers });
    if (oRes.ok) setOrders(await oRes.json());

    // Fetch Users
    const uRes = await fetch('/api/users', { headers });
    if (uRes.ok) setUsers(await uRes.json());
  };

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    try {
      let finalImageUrl = formData.imageUrl;
      
      if (imageFile) {
        const fd = new FormData();
        fd.append('image', imageFile);
        const upRes = await fetch('/api/upload', {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}` },
          body: fd
        });
        if (!upRes.ok) {
          const text = await upRes.text();
          throw new Error(`Upload failed: ${text}`);
        }
        const upData = JSON.parse(await upRes.text());
        if (upData.imageUrl) finalImageUrl = upData.imageUrl;
      }

      const payload = { ...formData, price: Number(formData.price), imageUrl: finalImageUrl };
      const url = isEditing && editingId ? `/api/products/${editingId}` : '/api/products';
      const method = isEditing ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(payload)
      });

      const resText = await res.text();
      if (res.ok) {
        setFormData({ name: '', price: '', description: '', isLimitedOffer: false, discount: 0, imageUrl: '', videoUrl: '' });
        setImageFile(null);
        setIsEditing(false);
        setEditingId(null);
        setFormError('');
        fetchData();
      } else {
        let errStr = resText;
        try { errStr = JSON.parse(resText).error || res.statusText; } catch(e) {}
        throw new Error(`Publish failed: ${errStr}`);
      }
    } catch (err: any) {
      setFormError(`An error occurred: ${err.message}`);
      console.error(err);
    }
  };

  const handleEdit = (p: Product) => {
    setIsEditing(true);
    setEditingId(p.id);
    setFormData({ 
      name: p.name || '', 
      price: String(p.price || ''), 
      description: p.description || '', 
      isLimitedOffer: Boolean(p.isLimitedOffer), 
      discount: p.discount || 0,
      imageUrl: p.imageUrl || '',
      videoUrl: p.videoUrl || ''
    });
    setFormError('');
  };

  const handleDelete = async (id: number) => {
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const resText = await res.text();
      if (res.ok) {
        fetchData();
      } else {
        let errStr = resText;
        try { errStr = JSON.parse(resText).error || res.statusText; } catch(e) {}
        setFormError(`Delete failed: ${errStr}`);
      }
    } catch (err: any) {
      setFormError(`Delete error: ${err.message}`);
      console.error(err);
    }
  };

  const handleOrderStatusChange = async (id: number, newStatus: string) => {
    const res = await fetch(`/api/orders/${id}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ status: newStatus })
    });
    if (res.ok) fetchData();
  };

  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white p-8 rounded-3xl shadow-xl border border-gray-100 max-w-sm w-full text-center">
          <ShieldCheckIcon className="w-12 h-12 text-accent mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-navy mb-2">Admin Access</h2>
          <p className="text-gray-500 text-sm mb-6">Enter the master password to access the dashboard.</p>
          {loginError && <div className="p-3 bg-red-50 text-red-600 rounded-lg text-sm mb-4 border border-red-100">{loginError}</div>}
          <form onSubmit={handleAdminLogin}>
            <input 
              type="password" 
              required
              value={adminPassword}
              onChange={e => setAdminPassword(e.target.value)}
              placeholder="Admin Password"
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 mb-4 focus:outline-none focus:ring-2 focus:ring-secondary text-center"
            />
            <button 
              type="submit" 
              disabled={isLoggingIn} 
              className="w-full bg-navy hover:bg-navy-light text-white font-bold py-3 rounded-xl transition-colors disabled:opacity-50"
            >
              {isLoggingIn ? 'Verifying...' : 'Access Dashboard'}
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="font-serif text-3xl md:text-4xl font-bold text-navy mb-8 flex items-center gap-3">
        <ShieldCheckIcon className="text-secondary" /> Admin Dashboard
      </h1>

      <div className="flex flex-col lg:flex-row gap-8">
        
        {/* Sidebar */}
        <div className="lg:w-64 flex-shrink-0 space-y-2">
          <button 
            onClick={() => setActiveTab('products')}
            className={`w-full flex items-center gap-3 px-6 py-4 rounded-xl font-medium transition-colors ${activeTab === 'products' ? 'bg-primary text-white shadow-lg' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
          >
            <Package size={20} /> Products
          </button>
          <button 
            onClick={() => setActiveTab('orders')}
            className={`w-full flex items-center gap-3 px-6 py-4 rounded-xl font-medium transition-colors ${activeTab === 'orders' ? 'bg-primary text-white shadow-lg' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
          >
            <ShoppingBag size={20} /> Orders
          </button>
          <button 
            onClick={() => setActiveTab('users')}
            className={`w-full flex items-center gap-3 px-6 py-4 rounded-xl font-medium transition-colors ${activeTab === 'users' ? 'bg-primary text-white shadow-lg' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
          >
            <Users size={20} /> Users
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 bg-white p-8 rounded-3xl shadow-xl shadow-navy/5 border border-gray-100 min-h-[500px]">
          
          {/* PRODUCTS TAB */}
          {activeTab === 'products' && (
            <div>
              <div className="flex justify-between items-center mb-8 pb-4 border-b">
                <h2 className="text-2xl font-bold text-navy">Manage Products</h2>
              </div>
              
              {/* Add/Edit Form */}
              <div className="bg-gray-50 p-6 rounded-2xl mb-8 border border-gray-200">
                <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                  {isEditing ? <Edit size={18} /> : <Plus size={18} />} 
                  {isEditing ? 'Edit Product' : 'Add New Product'}
                </h3>
                {formError && <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-lg text-sm border border-red-100">{formError}</div>}
                <form onSubmit={handleProductSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">Product Name</label>
                      <input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-white border border-gray-200 rounded-lg px-4 py-2" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Price (₦)</label>
                      <input required type="number" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} className="w-full bg-white border border-gray-200 rounded-lg px-4 py-2" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Description</label>
                    <textarea value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full bg-white border border-gray-200 rounded-lg px-4 py-2 resize-none" rows={2}></textarea>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">Upload Image Base (or use URL)</label>
                      <input type="file" accept="image/*" onChange={e => setImageFile(e.target.files?.[0] || null)} className="w-full bg-white border border-gray-200 rounded-lg px-4 py-2 text-sm" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Image URL Override</label>
                      <input value={formData.imageUrl} onChange={e => setFormData({...formData, imageUrl: e.target.value})} placeholder="https://..." className="w-full bg-white border border-gray-200 rounded-lg px-4 py-2" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">YouTube Video URL</label>
                    <input value={formData.videoUrl} onChange={e => setFormData({...formData, videoUrl: e.target.value})} placeholder="https://youtube.com/watch?v=..." className="w-full bg-white border border-gray-200 rounded-lg px-4 py-2" />
                  </div>
                  <div className="flex gap-6 items-center">
                    <label className="flex items-center gap-2">
                      <input type="checkbox" checked={Boolean(formData.isLimitedOffer)} onChange={e => setFormData({...formData, isLimitedOffer: e.target.checked})} className="w-4 h-4 text-secondary" />
                      Limited Offer Timer
                    </label>
                    <label className="flex flex-col">
                      <span className="text-sm font-medium">Discount %</span>
                      <input type="number" value={formData.discount} onChange={e => setFormData({...formData, discount: Number(e.target.value)})} className="w-20 bg-white border border-gray-200 rounded-lg px-2 py-1 text-center" />
                    </label>
                  </div>
                  <div className="flex gap-4 pt-2">
                    <button type="submit" className="bg-primary text-white px-6 py-2 rounded-lg font-bold hover:bg-primary-light">
                      {isEditing ? 'Save Changes' : 'Publish Product'}
                    </button>
                    {isEditing && (
                      <button type="button" onClick={() => {setIsEditing(false); setEditingId(null); setFormData({ name: '', price: '', description: '', isLimitedOffer: false, discount: 0, imageUrl: '', videoUrl: '' })}} className="bg-gray-200 text-gray-700 px-6 py-2 rounded-lg font-bold hover:bg-gray-300">
                        Cancel
                      </button>
                    )}
                  </div>
                </form>
              </div>

              {/* Product List */}
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 border-b">
                      <th className="p-4 font-semibold text-sm">Image</th>
                      <th className="p-4 font-semibold text-sm">Name</th>
                      <th className="p-4 font-semibold text-sm">Price</th>
                      <th className="p-4 font-semibold text-sm">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map(p => (
                      <tr key={p.id} className="border-b hover:bg-gray-50 transition-colors">
                        <td className="p-4"><img src={p.imageUrl} alt="" className="w-12 h-12 rounded object-cover" /></td>
                        <td className="p-4 font-medium text-navy">{p.name}</td>
                        <td className="p-4 text-primary font-bold">₦{p.price.toLocaleString()}</td>
                        <td className="p-4">
                          <div className="flex gap-2">
                            <button onClick={() => handleEdit(p)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"><Edit size={16}/></button>
                            <button onClick={() => handleDelete(p.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg"><Trash2 size={16}/></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ORDERS TAB */}
          {activeTab === 'orders' && (
            <div>
              <h2 className="text-2xl font-bold text-navy mb-8 pb-4 border-b">Recent Orders</h2>
              <div className="space-y-4">
                {orders.length === 0 ? <p className="text-gray-500">No orders yet.</p> : orders.map(o => (
                  <div key={o.id} className="bg-gray-50 p-6 rounded-2xl border border-gray-100 flex flex-col md:flex-row justify-between gap-4">
                    <div>
                      <h4 className="font-bold text-navy text-lg">{o.customerName}</h4>
                      <p className="text-sm text-gray-500">{o.customerEmail} • {o.customerPhone}</p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        {JSON.parse(o.items).map((item: any) => (
                          <span key={item.id} className="bg-white px-3 py-1 rounded-full text-xs font-medium border border-gray-200">
                            {item.quantity}x {item.name}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="text-right flex flex-col items-end gap-2">
                      <p className="text-2xl font-bold text-primary">₦{o.total.toLocaleString()}</p>
                      <p className="text-xs text-gray-400 font-mono">Ref: {o.paymentReference}</p>
                      
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-sm font-medium text-gray-600">Status:</span>
                        <select 
                          value={o.status || 'pending'}
                          onChange={(e) => handleOrderStatusChange(o.id, e.target.value)}
                          className={`text-xs font-bold uppercase tracking-wide px-3 py-1.5 rounded-lg border-2 outline-none cursor-pointer transition-colors
                            ${o.status === 'delivered' ? 'bg-green-50 text-green-700 border-green-200' : 
                              o.status === 'shipped' ? 'bg-blue-50 text-blue-700 border-blue-200' : 
                              o.status === 'cancelled' ? 'bg-red-50 text-red-700 border-red-200' : 
                              'bg-yellow-50 text-yellow-700 border-yellow-200'}`}
                        >
                          <option value="pending">Pending</option>
                          <option value="processing">Processing</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* USERS TAB */}
          {activeTab === 'users' && (
            <div>
              <h2 className="text-2xl font-bold text-navy mb-8 pb-4 border-b">Registered Users</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 border-b">
                      <th className="p-4 font-semibold text-sm">ID</th>
                      <th className="p-4 font-semibold text-sm">Email</th>
                      <th className="p-4 font-semibold text-sm">Role</th>
                      <th className="p-4 font-semibold text-sm">Joined</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map(u => (
                      <tr key={u.id} className="border-b hover:bg-gray-50">
                        <td className="p-4 text-gray-500">#{u.id}</td>
                        <td className="p-4 font-medium text-navy">{u.email}</td>
                        <td className="p-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${u.role === 'admin' ? 'bg-accent/20 text-accent-dark' : 'bg-gray-100 text-gray-600'}`}>{u.role}</span>
                        </td>
                        <td className="p-4 text-gray-500 text-sm">{new Date(u.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

const ShieldCheckIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/></svg>
);
