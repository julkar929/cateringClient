import { useState, type FormEvent } from 'react';
import { Mail, MapPin, Phone, Instagram, Linkedin, ArrowRight } from 'lucide-react';
import { Link } from '../lib/router.tsx';
import { useToast } from '../context/ToastContext.tsx';
import { BrandMark, XLogo } from './ui/Primitives.tsx';

export function Footer() {
  const [email, setEmail] = useState('');
  const { showToast } = useToast();

  const handleSubscribe = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      showToast('Please enter a valid email address.', 'error');
      return;
    }
    setEmail('');
    showToast('Subscribed to seasonal menu updates.', 'success');
  };

  return (
    <footer className="border-t border-[#E2E6E3] bg-[#141917] text-white">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand */}
          <div className="lg:col-span-4">
            <Link to="/" className="inline-flex items-center gap-2.5 text-white">
              <BrandMark className="h-7 w-7" />
              <span className="font-display text-xl font-semibold tracking-tight">CaterPro</span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#B6C0BC]">
              Connecting hosts, planners, and businesses with verified catering partners through fixed per-person packages, complete menus, and pay-after-completion billing.
            </p>
            <div className="mt-5 flex items-center gap-3">
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="CaterPro on X"
                className="flex h-9 w-9 items-center justify-center rounded-md border border-white/15 text-[#DCE2DF] hover:border-white/40 hover:text-white transition-colors"
              >
                <XLogo className="h-4 w-4" />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="CaterPro on Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-md border border-white/15 text-[#DCE2DF] hover:border-white/40 hover:text-white transition-colors"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                aria-label="CaterPro on LinkedIn"
                className="flex h-9 w-9 items-center justify-center rounded-md border border-white/15 text-[#DCE2DF] hover:border-white/40 hover:text-white transition-colors"
              >
                <Linkedin className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Quick links */}
          <div className="lg:col-span-2">
            <h3 className="font-sans text-sm font-semibold text-white">Navigation</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#B6C0BC]">
              <li><Link to="/" className="hover:text-white transition-colors">Home</Link></li>
              <li><Link to="/packages" className="hover:text-white transition-colors">Catering Services</Link></li>
              <li><Link to="/about" className="hover:text-white transition-colors">About Us</Link></li>
              <li><Link to="/contact" className="hover:text-white transition-colors">Contact</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-3">
            <h3 className="font-sans text-sm font-semibold text-white">Contact</h3>
            <ul className="mt-4 space-y-3 text-sm text-[#B6C0BC]">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#72B896]" />
                <span>Road 11, Banani, Dhaka 1213</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#72B896]" />
                <span className="tabular-nums">+880 1700-000100</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#72B896]" />
                <a href="https://www.julkarnain.com" target="_blank" rel="noopener noreferrer" className="hover:underline">www.julkarnain.com</a>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="lg:col-span-3">
            <h3 className="font-sans text-sm font-semibold text-white">Seasonal Menu Dispatch</h3>
            <p className="mt-3 text-sm text-[#B6C0BC] leading-relaxed">
              Occasional updates on newly verified caterers and seasonal banquet menus.
            </p>
            <form onSubmit={handleSubscribe} className="mt-4 flex gap-2">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                aria-label="Email address for newsletter"
                className="min-w-0 flex-1 rounded-md border border-white/15 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-[#8E9B95] focus:border-[#72B896] focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Subscribe"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[#0F5132] text-white hover:bg-[#146C43] transition-colors"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 text-xs text-[#9BA8A2] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} CaterPro. All rights reserved.</p>
          <p>Fixed per-person pricing · Pay only after event completion</p>
        </div>
      </div>
    </footer>
  );
}
