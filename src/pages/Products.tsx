import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { useCart, Product } from '../contexts/CartContext';
import { ShoppingCart } from 'lucide-react';

export default function Products() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();
  const [timers, setTimers] = useState<Record<number, number>>({});

  useEffect(() => {
    fetch('/api/products')
      .then((res) => res.json())
      .then((data) => {
        setProducts(data);
        setLoading(false);
        // Initialize random timers for limited offers (either 30 mins or 2 hours in ms)
        const newTimers: Record<number, number> = {};
        data.forEach((p: Product) => {
          if (p.isLimitedOffer) {
            const isThirtyMins = Math.random() > 0.5;
            newTimers[p.id] = Date.now() + (isThirtyMins ? 30 * 60 * 1000 : 2 * 60 * 60 * 1000);
          }
        });
        setTimers(newTimers);
      })
      .catch(console.error);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setTimers((prev) => ({ ...prev })); // Force re-render for countdowns
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const formatTime = (ms: number) => {
    const d = new Date(Math.max(0, ms - Date.now()));
    const h = String(d.getUTCHours()).padStart(2, '0');
    const m = String(d.getUTCMinutes()).padStart(2, '0');
    const s = String(d.getUTCSeconds()).padStart(2, '0');
    return `${h}:${m}:${s}`;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-secondary"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-12 text-center">
        <h1 className="font-serif text-4xl md:text-5xl font-bold text-navy mb-4">Our Collection</h1>
        <p className="text-gray-600 max-w-2xl mx-auto">Discover our highly curated selection of premium fragrances. Find the scent that resonates with your true essence.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {products.map((product, i) => (
          <motion.div
            key={product.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all border border-gray-100 group flex flex-col"
          >
            <div className="relative h-64 overflow-hidden bg-gray-100">
              {product.videoUrl && product.videoUrl.includes('youtube.com') ? (
                <iframe 
                  src={product.videoUrl.replace('watch?v=', 'embed/').split('&')[0]} 
                  className="w-full h-full"
                  frameBorder="0" 
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                  allowFullScreen
                ></iframe>
              ) : product.videoUrl && product.videoUrl.includes('youtu.be') ? (
                <iframe 
                  src={`https://www.youtube.com/embed/${product.videoUrl.split('/').pop()?.split('?')[0]}`}
                  className="w-full h-full"
                  frameBorder="0" 
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                  allowFullScreen
                ></iframe>
              ) : (
                <img 
                  src={product.imageUrl || 'https://images.unsplash.com/photo-1594035910387-fea47794261f?w=500&q=80'} 
                  alt={product.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              )}
              {product.isLimitedOffer && timers[product.id] && (
                <div className="absolute top-4 left-4 bg-red-500 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                  Ends in {formatTime(timers[product.id])}
                </div>
              )}
              {product.discount > 0 && (
                <div className="absolute top-4 right-4 bg-accent text-navy font-bold text-sm px-3 py-1 rounded-full shadow-md">
                  -{product.discount}%
                </div>
              )}
            </div>
            
            <div className="p-6 flex-1 flex flex-col">
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-bold text-xl text-navy">{product.name}</h3>
                <div className="flex flex-col items-end">
                  <span className="font-bold text-primary">₦{(product.discount > 0 ? (product.price * (1 - product.discount/100)) : product.price).toLocaleString(undefined, {maximumFractionDigits: 0})}</span>
                  {product.discount > 0 && <span className="text-xs text-gray-400 line-through">₦{product.price.toLocaleString(undefined, {maximumFractionDigits: 0})}</span>}
                </div>
              </div>
              <p className="text-sm text-gray-500 mb-6 flex-1 line-clamp-2">{product.description}</p>
              
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => addToCart(product)}
                className="w-full bg-navy text-white hover:bg-secondary py-3 rounded-lg font-medium transition-colors flex justify-center items-center gap-2 group-hover:bg-secondary"
              >
                <ShoppingCart size={18} /> Add to Cart
              </motion.button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
