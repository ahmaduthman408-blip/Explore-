import React from 'react';
import { motion } from 'motion/react';

export default function About() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white p-8 md:p-12 rounded-3xl shadow-xl shadow-navy/5"
      >
        <h1 className="font-serif text-4xl md:text-5xl font-bold text-navy mb-8 text-center">About <span className="text-secondary">Explore Menu</span></h1>
        
        <div className="prose prose-lg prose-blue max-w-none text-gray-700 leading-relaxed space-y-6">
          <p>
            Welcome to <strong>Explore Menu</strong>, your number one source for all things fragrance. We're dedicated to giving you the very best of perfumes, with a focus on quality, customer service, and uniqueness.
          </p>
          
          <div className="my-10 h-64 rounded-xl overflow-hidden relative">
            <img src="https://images.unsplash.com/photo-1616401784845-180882ba9ba8?q=80&w=2000" alt="Perfume Store" className="w-full h-full object-cover" />
          </div>

          <h3 className="text-2xl font-bold text-navy font-serif">Our Story</h3>
          <p>
            Founded by passionate fragrance enthusiasts, Explore Menu has come a long way from its beginnings. When we first started out, our passion for helping people find their signature scent drove us to do intense research, and gave us the impetus to turn hard work and inspiration into to a booming online store. We now serve customers all over Nigeria.
          </p>

          <h3 className="text-2xl font-bold text-navy font-serif">Why Choose Us?</h3>
          <ul className="list-disc pl-6 space-y-2">
            <li><strong>Authenticity Guaranteed:</strong> We sell 100% genuine products directly from verified manufacturers. Included: <span className="text-primary font-medium">24k, Rigg, Explore, Eskoda, Chairman, Pure Love, and more.</span></li>
            <li><strong>Premium Experience:</strong> We believe checking out should be seamless. Our modern UI and secure Paystack integration guarantees safety.</li>
            <li><strong>Unmatched Support:</strong> Easily reach out to us via WhatsApp for instant support after checkout.</li>
          </ul>

          <p className="mt-8 pt-8 border-t border-gray-100 text-center font-serif text-xl italic text-gray-500">
            "A fragrance is like a signature, so that even after a woman leaves the room, her fragrance should reveal she's been there." 
          </p>
        </div>
      </motion.div>
    </div>
  );
}
