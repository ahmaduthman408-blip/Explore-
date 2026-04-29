import React from 'react';
import { motion } from 'motion/react';
import { MapPin, Phone, Mail, Clock } from 'lucide-react';

export default function Contact() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
      <div className="text-center mb-16">
        <h1 className="font-serif text-4xl md:text-5xl font-bold text-navy mb-4">Get In Touch</h1>
        <p className="text-gray-600 max-w-2xl mx-auto text-lg">Have a question about our fragrances or an existing order? We're here to help.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white p-8 md:p-10 rounded-3xl shadow-xl shadow-navy/5"
        >
          <h2 className="text-2xl font-bold text-navy mb-6">Send us a message</h2>
          <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">First Name</label>
                <input type="text" className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-secondary focus:bg-white transition-all" placeholder="John" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Last Name</label>
                <input type="text" className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-secondary focus:bg-white transition-all" placeholder="Doe" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
              <input type="email" className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-secondary focus:bg-white transition-all" placeholder="john@example.com" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Message</label>
              <textarea rows={5} className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-secondary focus:bg-white transition-all resize-none" placeholder="How can we help you?"></textarea>
            </div>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full bg-primary hover:bg-primary-light text-white font-bold py-4 rounded-lg shadow-md transition-colors"
            >
              Send Message
            </motion.button>
          </form>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-8"
        >
          <div className="bg-navy text-white p-8 rounded-3xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-secondary/20 rounded-full blur-3xl -mr-10 -mt-10"></div>
            <h3 className="text-2xl font-bold mb-8 relative z-10">Contact Information</h3>
            <div className="space-y-6 relative z-10">
              <div className="flex items-center gap-4">
                <div className="bg-white/10 p-3 rounded-full"><Phone className="w-6 h-6 text-accent" /></div>
                <div>
                  <p className="text-sm text-gray-400">Call/WhatsApp</p>
                  <p className="font-bold text-lg">09135670770</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="bg-white/10 p-3 rounded-full"><Mail className="w-6 h-6 text-accent" /></div>
                <div>
                  <p className="text-sm text-gray-400">Email</p>
                  <p className="font-bold text-lg">info@exploremenu.com</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="bg-white/10 p-3 rounded-full"><MapPin className="w-6 h-6 text-accent" /></div>
                <div>
                  <p className="text-sm text-gray-400">Office</p>
                  <p className="font-bold">Lagos, Nigeria</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="bg-white/10 p-3 rounded-full"><Clock className="w-6 h-6 text-accent" /></div>
                <div>
                  <p className="text-sm text-gray-400">Working Hours</p>
                  <p className="font-bold">Mon - Sat: 9:00 AM - 6:00 PM</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-gray-200 h-64 rounded-3xl overflow-hidden shadow-inner">
            {/* Simple placeholder for map */}
            <div className="w-full h-full flex items-center justify-center bg-gray-300">
              <p className="text-gray-500 font-medium flex items-center gap-2"><MapPin/> Map View (Lagos, Nigeria)</p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
