import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useCart } from '../contexts/CartContext';
import { useNavigate } from 'react-router-dom';

declare global {
  interface Window {
    PaystackPop: any;
  }
}

export default function Checkout() {
  const { items, total, clearCart } = useCart();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  React.useEffect(() => {
    // Load Paystack Script
    const script = document.createElement('script');
    script.src = 'https://js.paystack.co/v1/inline.js';
    script.async = true;
    document.body.appendChild(script);
    return () => { document.body.removeChild(script); };
  }, []);

  if (items.length === 0) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center px-4">
        <h2 className="text-2xl font-bold text-navy mb-4">Your cart is empty</h2>
        <button onClick={() => navigate('/products')} className="text-secondary font-bold hover:underline">
          Go back to shop
        </button>
      </div>
    );
  }

  const handlePayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!window.PaystackPop) {
      alert('Payment system is currently loading, please try again in a few seconds.');
      return;
    }

    setLoading(true);

    const handler = window.PaystackPop.setup({
      key: 'pk_live_e5b70f1b56437bb00b89ba158b1958a2d6176214', // The provided public key
      email: email,
      amount: total * 100, // in kobo
      currency: 'NGN',
      callback: async (response: any) => {
        // Payment successful
        try {
          const res = await fetch('/api/orders', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              customerName: name,
              customerEmail: email,
              customerPhone: phone,
              items,
              total,
              paymentReference: response.reference
            })
          });

          if (res.ok) {
            clearCart();
            // WhatsApp redirection
            const orderDetails = items.map(i => `${i.quantity}x ${i.name}`).join(', ');
            const message = encodeURIComponent(`Hi Explore Menu! I just paid ₦${total.toLocaleString()} for my order.\nPayment Ref: ${response.reference}\nItems: ${orderDetails}\nName: ${name}`);
            window.location.href = `https://wa.me/2349135670770?text=${message}`;
          }
        } catch (err) {
          console.error('Order save error', err);
          alert('Payment successful, but there was an error saving your order. Please contact support via WhatsApp.');
        } finally {
          setLoading(false);
        }
      },
      onClose: () => {
        setLoading(false);
        alert('Transaction was not completed, window closed.');
      },
    });

    handler.openIframe();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        
        {/* Checkout Form */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <h2 className="font-serif text-3xl font-bold text-navy mb-8">Checkout Details</h2>
          <form className="bg-white p-8 rounded-3xl shadow-xl shadow-navy/5 border border-gray-100 space-y-6" onSubmit={handlePayment}>
            <div>
              <label className="block text-sm font-medium text-navy mb-2">Full Name</label>
              <input required value={name} onChange={e => setName(e.target.value)} type="text" className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-secondary" />
            </div>
            <div>
              <label className="block text-sm font-medium text-navy mb-2">Email Address</label>
              <input required value={email} onChange={e => setEmail(e.target.value)} type="email" className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-secondary" />
            </div>
            <div>
              <label className="block text-sm font-medium text-navy mb-2">Phone Number</label>
              <input required value={phone} onChange={e => setPhone(e.target.value)} type="tel" className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-secondary" />
            </div>
            
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              disabled={loading}
              type="submit"
              className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-4 rounded-xl shadow-lg transition-colors flex items-center justify-center gap-2 mt-8 disabled:opacity-50"
            >
              {loading ? 'Opening Paystack...' : `Pay ₦${total.toLocaleString()} Securely`}
            </motion.button>
            <p className="text-center text-xs text-gray-400 mt-4 flex items-center justify-center gap-1">
              Secured by Paystack 🔒
            </p>
          </form>
        </motion.div>

        {/* Order Summary */}
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="bg-gray-50 p-8 rounded-3xl border border-gray-200 h-fit">
          <h3 className="font-bold text-xl text-navy mb-6">Order Summary</h3>
          <div className="space-y-4 mb-6">
            {items.map(item => (
              <div key={item.id} className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gray-100 rounded-md overflow-hidden">
                    <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <p className="font-bold text-navy">{item.name}</p>
                    <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                  </div>
                </div>
                <p className="font-bold text-primary">₦{(item.price * item.quantity).toLocaleString()}</p>
              </div>
            ))}
          </div>
          
          <div className="pt-6 border-t border-gray-200 space-y-3">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span>₦{total.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Shipping</span>
              <span className="text-green-600 font-medium">Free</span>
            </div>
            <div className="flex justify-between items-center text-xl font-bold text-navy pt-3 border-t border-gray-200">
              <span>Total</span>
              <span className="text-secondary">₦{total.toLocaleString()}</span>
            </div>
          </div>
        </motion.div>

      </div>
    </div>
  );
}
