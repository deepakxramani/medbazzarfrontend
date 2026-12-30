import { Link } from 'react-router-dom';
import { Mail, Phone, ShieldCheck, Truck, Clock, RotateCcw } from 'lucide-react';
import appstore from '@/assets/appstore.png';
import gplay from '@/assets/gplay.png';
import logo from '@/assets/MedBazzarNewLogo1.png';
import { STORE_INFO } from '@/lib/constants';

const TRUST_ITEMS = [
  { icon: ShieldCheck, title: '100% Genuine', desc: 'Verified pharmacy partners' },
  { icon: Truck, title: 'Fast Delivery', desc: 'Free above ₹499' },
  { icon: Clock, title: '24/7 Support', desc: 'Pharmacist assistance' },
  { icon: RotateCcw, title: 'Easy Returns', desc: 'Hassle-free refunds' },
];

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-16 border-t border-border bg-slate-900 text-slate-300">
      {/* Trust bar */}
      <div className="border-b border-slate-800 bg-slate-900/60">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6 grid grid-cols-2 lg:grid-cols-4 gap-6">
          {TRUST_ITEMS.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">{title}</p>
                <p className="text-xs text-slate-400">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main footer */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        <div className="space-y-4">
          <Link to="/" className="inline-flex items-center rounded-lg bg-white px-2.5 py-1.5">
            <img src={logo} alt={STORE_INFO.name} className="h-7 w-auto object-contain" />
          </Link>
          <p className="text-sm text-slate-400 leading-relaxed">{STORE_INFO.tagline}</p>
          <div className="flex items-center gap-2 pt-1">
            <img src={gplay} alt="Get it on Google Play" className="h-9 w-auto rounded-md opacity-90 hover:opacity-100 transition-opacity" />
            <img src={appstore} alt="Download on the App Store" className="h-9 w-auto rounded-md opacity-90 hover:opacity-100 transition-opacity" />
          </div>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-white mb-4">Quick Links</h4>
          <ul className="space-y-2.5 text-sm">
            <li><Link to="/" className="hover:text-emerald-400 transition-colors">Home</Link></li>
            <li><Link to="/filterpage" className="hover:text-emerald-400 transition-colors">Browse All Products</Link></li>
            <li><Link to="/filterpage?discounted=1" className="hover:text-emerald-400 transition-colors">Deals &amp; Offers</Link></li>
            <li><Link to="/productcart" className="hover:text-emerald-400 transition-colors">Shopping Cart</Link></li>
            <li><Link to="/userprofile" className="hover:text-emerald-400 transition-colors">My Account</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-white mb-4">Popular Categories</h4>
          <ul className="space-y-2.5 text-sm">
            {[
              'Personal Care',
              'Health & Fitness',
              'Mom & Baby',
              'Elderly Care',
              'Medicines',
              'Wellness',
            ].map((name) => (
              <li key={name}>
                <Link
                  to={`/filterpage?q=${encodeURIComponent(name)}`}
                  className="hover:text-emerald-400 transition-colors"
                >
                  {name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-4">
          <h4 className="text-sm font-semibold text-white mb-4">Contact Us</h4>
          <a
            href={`mailto:${STORE_INFO.email}`}
            className="flex items-center gap-3 text-sm hover:text-emerald-400 transition-colors"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-800 text-emerald-400">
              <Mail className="h-4 w-4" />
            </span>
            <span>{STORE_INFO.email}</span>
          </a>
          <a
            href={`tel:${STORE_INFO.phone.replace(/\s+/g, '')}`}
            className="flex items-center gap-3 text-sm hover:text-emerald-400 transition-colors"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-800 text-emerald-400">
              <Phone className="h-4 w-4" />
            </span>
            <span>{STORE_INFO.phone}</span>
          </a>
          <p className="text-xs text-slate-500 pt-2">
            Admin portal:{' '}
            <Link to="/adminlogin" className="text-slate-400 underline hover:text-emerald-400">
              Staff Sign In
            </Link>
          </p>
        </div>
      </div>

      {/* Bottom copyright */}
      <div className="border-t border-slate-800">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <p>© {year} {STORE_INFO.name}. All rights reserved.</p>
          <p>Secure payments powered by Razorpay • Encrypted checkout</p>
        </div>
      </div>
    </footer>
  );
}
