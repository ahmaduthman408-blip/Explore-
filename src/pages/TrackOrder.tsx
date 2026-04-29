import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Search, Package, CheckCircle, Truck, Clock } from 'lucide-react';

export default function TrackOrder() {
  const [ref, setRef] = useState('');
  const [order, setOrder] = useState<any>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ref.trim()) return;

    setLoading(true);
    setError('');
    setOrder(null);

    try {
      const res = await fetch(`/api/orders/track/${ref.trim()}`);
      if (!res.ok) {
        throw new Error('Order not found. Please check your tracking number.');
      }
      const data = await res.json();
      setOrder(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getStatusStep = (status: string) => {
    switch(status) {
      case 'pending': return 1;
      case 'processing': return 2;
      case 'shipped': return 3;
      case 'delivered': return 4;
      default: return 1; // cancelled handling separately maybe
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 min-h-[70vh]">
      <div className="text-center mb-12">
        <h1 className="font-serif text-4xl md:text-5xl font-bold text-navy mb-4">Track Your Order</h1>
        <p className="text-gray-600 max-w-2xl mx-auto">Enter your payment reference number to get real-time updates on your fragrance order.</p>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white p-8 rounded-3xl shadow-xl shadow-navy/5 max-w-2xl mx-auto border border-gray-100"
      >
        <form onSubmit={handleTrack} className="flex flex-col sm:flex-row gap-4 mb-4">
          <input 
            type="text"
            required
            value={ref}
            onChange={(e) => setRef(e.target.value)}
            placeholder="e.g. T4389283921..."
            className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-secondary uppercase"
          />
          <button 
            type="submit"
            disabled={loading}
            className="bg-secondary hover:bg-secondary-light text-white px-8 py-3 rounded-xl font-bold transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : <><Search size={20} /> Track</>}
          </button>
        </form>

        {error && (
          <div className="p-4 bg-red-50 text-red-600 rounded-xl text-center font-medium border border-red-100">
            {error}
          </div>
        )}

        {order && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-8 pt-8 border-t border-gray-100">
            <h3 className="font-bold text-xl text-navy mb-6 text-center">Order Status: <span className="uppercase text-secondary ml-2">{order.status}</span></h3>
            
            {order.status !== 'cancelled' ? (
              <div className="relative mb-12">
                <div className="absolute top-1/2 left-0 w-full h-1 bg-gray-100 -translate-y-1/2"></div>
                <div 
                  className="absolute top-1/2 left-0 h-1 bg-green-500 -translate-y-1/2 transition-all duration-1000"
                  style={{ width: `${Math.max(0, (getStatusStep(order.status) - 1) * 33.33)}%` }}
                ></div>
                
                <div className="relative flex justify-between">
                  {/* Step 1 */}
                  <div className="flex flex-col items-center">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center z-10 ${getStatusStep(order.status) >= 1 ? 'bg-green-500 text-white shadow-lg shadow-green-500/30' : 'bg-gray-200 text-gray-400'}`}>
                      <Clock size={20} />
                    </div>
                    <span className="text-xs font-semibold mt-2 text-navy">Pending</span>
                  </div>
                  {/* Step 2 */}
                  <div className="flex flex-col items-center">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center z-10 ${getStatusStep(order.status) >= 2 ? 'bg-green-500 text-white shadow-lg shadow-green-500/30' : 'bg-gray-200 text-gray-400'}`}>
                      <Package size={20} />
                    </div>
                    <span className="text-xs font-semibold mt-2 text-navy">Processing</span>
                  </div>
                  {/* Step 3 */}
                  <div className="flex flex-col items-center">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center z-10 ${getStatusStep(order.status) >= 3 ? 'bg-green-500 text-white shadow-lg shadow-green-500/30' : 'bg-gray-200 text-gray-400'}`}>
                      <Truck size={20} />
                    </div>
                    <span className="text-xs font-semibold mt-2 text-navy">Shipped</span>
                  </div>
                  {/* Step 4 */}
                  <div className="flex flex-col items-center">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center z-10 ${getStatusStep(order.status) >= 4 ? 'bg-green-500 text-white shadow-lg shadow-green-500/30' : 'bg-gray-200 text-gray-400'}`}>
                      <CheckCircle size={20} />
                    </div>
                    <span className="text-xs font-semibold mt-2 text-navy">Delivered</span>
                  </div>
                </div>
              </div>
            ) : (
             <div className="p-4 bg-red-50 rounded-xl text-center mb-8 border border-red-100 font-bold text-red-600">
               This order has been cancelled.
             </div>
            )}

            <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100 text-sm">
              <div className="flex justify-between mb-2">
                <span className="text-gray-500">Order Date:</span>
                <span className="font-medium">{new Date(order.createdAt).toLocaleDateString()}</span>
              </div>
              <div className="flex justify-between mb-2">
                <span className="text-gray-500">Customer:</span>
                <span className="font-medium">{order.customerName}</span>
              </div>
              <div className="flex justify-between mb-4 pb-4 border-b border-gray-200">
                <span className="text-gray-500">Total Paid:</span>
                <span className="font-bold text-primary">₦{order.total.toLocaleString()}</span>
              </div>
              
              <h4 className="font-bold text-navy mb-2">Items</h4>
              <ul className="space-y-2">
                {JSON.parse(order.items).map((item: any, i: number) => (
                  <li key={i} className="flex justify-between">
                    <span>{item.quantity}x {item.name}</span>
                    <span className="font-medium text-gray-600">₦{(item.price * item.quantity).toLocaleString()}</span>
                  </li>
                ))}
              </ul>
            </div>
            
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
