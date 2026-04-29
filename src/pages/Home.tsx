import React from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { ArrowRight, Star, ShieldCheck, Truck } from 'lucide-react';

export default function Home() {
  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-navy text-white w-full">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1615486171448-472e399c687e?q=80&w=2938&auto=format&fit=crop" 
            alt="Perfumes" 
            className="w-full h-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/80 to-transparent"></div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full flex items-center pt-4 pb-4 md:pt-6 md:pb-6">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="max-w-2xl"
          >
            <motion.span 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-accent font-semibold tracking-wider uppercase text-sm mb-2 block"
            >
              Discover Your Signature Scent
            </motion.span>
            <h1 className="font-serif text-5xl sm:text-6xl md:text-7xl font-bold leading-tight mb-6">
              Luxury Fragrances <br/>
              <span className="text-secondary">Redefined.</span>
            </h1>
            <p className="text-lg sm:text-xl text-gray-300 mb-8 max-w-lg leading-relaxed">
              Experience the world's most captivating brands including 24k, Rigg, and Explore. Elevate your presence with every spray.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link to="/products">
                <motion.button 
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="bg-secondary hover:bg-secondary-light text-white px-8 py-4 rounded-full font-bold shadow-lg shadow-secondary/30 flex items-center gap-2 transition-colors"
                >
                  Shop Collection <ArrowRight size={20} />
                </motion.button>
              </Link>
              <Link to="/about">
                <motion.button 
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 text-white px-8 py-4 rounded-full font-bold transition-colors"
                >
                  Our Story
                </motion.button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="pt-2 pb-6 md:pt-4 md:pb-8 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {[
              { icon: <Star className="w-8 h-8 text-secondary" />, title: "Premium Quality", desc: "100% authentic designer fragrances sourced directly." },
              { icon: <Truck className="w-8 h-8 text-secondary" />, title: "Fast Delivery", desc: "Nationwide shipping across Nigeria within 48 hours." },
              { icon: <ShieldCheck className="w-8 h-8 text-secondary" />, title: "Secure Checkout", desc: "Safe and secure payments powered by Paystack." },
            ].map((f, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-gray-50 p-8 rounded-2xl border border-gray-100 hover:shadow-xl transition-shadow group"
              >
                <div className="mb-4 bg-white w-16 h-16 rounded-full flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                  {f.icon}
                </div>
                <h3 className="text-xl font-bold text-navy mb-2">{f.title}</h3>
                <p className="text-gray-600 leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
      
      {/* Quick CTA */}
      <section className="py-12 md:py-16 bg-primary text-white text-center relative overflow-hidden">
        <div className="absolute inset-0 z-0 opacity-20">
          <img src="https://images.unsplash.com/photo-1588405748880-12d1d2a59f75?q=80&w=2000" className="w-full h-full object-cover" alt="" />
          <div className="absolute inset-0 bg-primary/80" />
        </div>
        <div className="relative z-10 max-w-3xl mx-auto px-4">
          <h2 className="font-serif text-4xl md:text-5xl font-bold mb-6 text-accent">Limited Time Offers Await</h2>
          <p className="text-lg text-white/80 mb-8">Join thousands of customers who have found their perfect scent today.</p>
          <Link to="/products">
            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="bg-white text-primary px-10 py-4 rounded-full font-bold shadow-xl hover:shadow-2xl transition-all"
            >
              Explore Menu Now
            </motion.button>
          </Link>
        </div>
      </section>
    </div>
  );
}
