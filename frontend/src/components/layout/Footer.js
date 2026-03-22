/**
 * @file components/layout/Footer.js
 */
import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => (
  <footer className="bg-gray-900 dark:bg-slate-950 text-white mt-16">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">S</span>
            </div>
            <span className="text-xl font-bold">ShopHub</span>
          </div>
          <p className="text-gray-400 text-sm leading-relaxed">Your one-stop destination for all your shopping needs. Quality products, great prices, fast delivery.</p>
          <div className="flex gap-3 mt-4">
            {['Facebook', 'Twitter', 'Instagram'].map(s => (
              <a key={s} href="#" className="w-8 h-8 bg-gray-700 hover:bg-blue-600 rounded-full flex items-center justify-center transition-colors text-sm">
                {s[0]}
              </a>
            ))}
          </div>
        </div>
        {[
          { title: 'Shop', links: [['All Products', '/products'], ['Electronics', '/category/electronics'], ['Fashion', '/category/fashion'], ['Flash Sale', '/products?isFlashSale=true']] },
          { title: 'Account', links: [['Login', '/login'], ['Register', '/register'], ['My Orders', '/orders'], ['Wishlist', '/wishlist']] },
          { title: 'Support', links: [['Help Center', '#'], ['Returns', '#'], ['Track Order', '/orders'], ['Contact Us', '#']] },
        ].map(col => (
          <div key={col.title}>
            <h3 className="font-semibold text-sm uppercase tracking-wider mb-4 text-gray-300">{col.title}</h3>
            <ul className="space-y-2">
              {col.links.map(([label, to]) => (
                <li key={label}><Link to={to} className="text-gray-400 hover:text-white text-sm transition-colors">{label}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-gray-800 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <p className="text-gray-500 text-sm">© {new Date().getFullYear()} ShopHub. All rights reserved.</p>
        <div className="flex items-center gap-4">
          {['Visa', 'Mastercard', 'UPI', 'RazorPay'].map(p => (
            <span key={p} className="text-xs bg-gray-700 text-gray-300 px-2 py-1 rounded">{p}</span>
          ))}
        </div>
      </div>
    </div>
  </footer>
);

export default Footer;
