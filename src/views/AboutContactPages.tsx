import { useState, type FormEvent } from 'react';
import { Loader2, Mail, MapPin, Phone, ShieldCheck, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Link, useRouter } from '../lib/router.tsx';
import { apiRequest } from '../lib/api.ts';
import { useToast } from '../context/ToastContext.tsx';
import { SafeImage } from '../components/ui/Primitives.tsx';

export function AboutPage() {
  return (
    <div className="bg-white">
      <div className="border-b border-[#E2E6E3] bg-[#F6F7F5]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <h1 className="font-display text-3xl font-semibold tracking-tight text-[#141917] sm:text-4xl">
            About CaterPro
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#434E49]">
            We built CaterPro to replace scattered phone quotes, hidden charges, and manual spreadsheets with a transparent marketplace connecting event hosts and verified catering businesses.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6 space-y-5">
            <h2 className="font-display text-2xl font-semibold text-[#141917]">
              Built around clarity for hosts and kitchens alike
            </h2>
            <p className="text-sm leading-relaxed text-[#434E49]">
              Every catering package on CaterPro carries a fixed per-person rate and a complete embedded menu list. Customers know the exact total before requesting a booking, calculated strictly on our server rather than negotiated ad hoc.
            </p>
            <p className="text-sm leading-relaxed text-[#434E49]">
              Our Pay After Service Completion model aligns incentives on both sides: kitchens deliver memorable hospitality through clear progress stages—Confirmed, Preparation, In Progress, and Completed—and only then does full verified payment open for the host.
            </p>
            <div className="pt-2">
              <Link
                to="/packages"
                className="inline-flex items-center gap-2 rounded-md bg-[#0F5132] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#0A3C25] transition-colors"
              >
                Explore Packages
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
          <div className="lg:col-span-6 overflow-hidden rounded-lg border border-[#E2E6E3]">
            <SafeImage
              src="/src/assets/images/pkg_family_gathering_1798657807116.jpg"
              alt="Guests enjoying family-style catering service"
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
        </div>

        <div className="mt-16 grid grid-cols-1 gap-8 border-t border-[#E2E6E3] pt-12 md:grid-cols-3">
          <div>
            <p className="font-mono-num text-xs font-medium text-[#0F5132]">01.</p>
            <h3 className="mt-2 font-display text-lg font-semibold text-[#141917]">For Customers</h3>
            <p className="mt-2 text-sm text-[#434E49] leading-relaxed">
              Filter packages by budget and guest count, consult CaterPro Assistant for menu advice, download PDF quotations, and track event milestones effortlessly.
            </p>
          </div>
          <div>
            <p className="font-mono-num text-xs font-medium text-[#0F5132]">02.</p>
            <h3 className="mt-2 font-display text-lg font-semibold text-[#141917]">For Catering Managers</h3>
            <p className="mt-2 text-sm text-[#434E49] leading-relaxed">
              Create rich packages with embedded menus, manage event schedules on a live calendar, and monitor verified revenue and awaiting payments in real time.
            </p>
          </div>
          <div>
            <p className="font-mono-num text-xs font-medium text-[#0F5132]">03.</p>
            <h3 className="mt-2 font-display text-lg font-semibold text-[#141917]">For Administrators</h3>
            <p className="mt-2 text-sm text-[#434E49] leading-relaxed">
              Authorize verified catering partners, moderate listings and categories, audit platform-wide bookings, and monitor payment transaction integrity.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ContactPage() {
  const { search } = useRouter();
  const isPartner = new URLSearchParams(search).get('topic') === 'partner';
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [eventType, setEventType] = useState(isPartner ? 'Catering Partner Onboarding' : 'Wedding Catering');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const { showToast } = useToast();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await apiRequest('/api/contact', {
        method: 'POST',
        body: JSON.stringify({ name, email, eventType, message }),
      });
      setSubmitted(true);
      setName('');
      setEmail('');
      setMessage('');
      showToast('Message received. Our team will respond shortly.', 'success');
    } catch (err) {
      showToast((err as Error).message || 'Could not send message.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white">
      <div className="border-b border-[#E2E6E3] bg-[#F6F7F5]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <h1 className="font-display text-3xl font-semibold tracking-tight text-[#141917] sm:text-4xl">
            {isPartner ? 'Partner With CaterPro' : 'Contact Us'}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#434E49]">
            {isPartner
              ? 'Share your kitchen name, service capacity, and specialties so our admin team can authorize your manager account.'
              : 'Questions about a booking, menu customization, or partner onboarding? Reach our events desk directly.'}
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-6">
            <h2 className="font-display text-xl font-semibold text-[#141917]">Direct Desk</h2>
            <div className="space-y-4 text-sm text-[#434E49]">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#0F5132]" />
                <span>House 42, Road 11, Banani, Dhaka 1213, Bangladesh</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 shrink-0 text-[#0F5132]" />
                <span className="tabular-nums">+880 1700-000100</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 shrink-0 text-[#0F5132]" />
                <a href="https://www.julkarnain.com" target="_blank" rel="noopener noreferrer" className="hover:underline">www.julkarnain.com</a>
              </div>
            </div>
            <div className="rounded-lg border border-[#E2E6E3] bg-[#F6F7F5] p-5 text-xs text-[#434E49] leading-relaxed">
              <p className="flex items-center gap-2 font-semibold text-[#141917]">
                <ShieldCheck className="h-4 w-4 text-[#0F5132]" />
                Partner Authorization Policy
              </p>
              <p className="mt-2">
                To keep package quality consistent, Catering Manager accounts are authorized exclusively by CaterPro administrators rather than open self-registration.
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            {submitted ? (
              <div className="rounded-lg border border-[#0F5132]/30 bg-[#ECF4F0] p-8 text-center">
                <CheckCircle2 className="mx-auto h-8 w-8 text-[#0F5132]" />
                <h3 className="mt-3 font-display text-xl font-semibold text-[#141917]">Inquiry sent</h3>
                <p className="mt-2 text-sm text-[#434E49]">
                  Thank you for contacting CaterPro. An events coordinator will reply within one business day.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-5 rounded-md border border-[#0F5132] px-4 py-2 text-sm font-medium text-[#0F5132]"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="rounded-lg border border-[#E2E6E3] bg-white p-6 sm:p-8 space-y-4"
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[#141917]">Full Name</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full rounded-md border border-[#CDD4CF] px-3.5 py-2.5 text-sm focus:border-[#0F5132] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[#141917]">Email Address</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full rounded-md border border-[#CDD4CF] px-3.5 py-2.5 text-sm focus:border-[#0F5132] focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#141917]">Topic / Event Type</label>
                  <select
                    value={eventType}
                    onChange={(e) => setEventType(e.target.value)}
                    className="w-full rounded-md border border-[#CDD4CF] bg-white px-3.5 py-2.5 text-sm focus:border-[#0F5132] focus:outline-none"
                  >
                    <option>Wedding Catering</option>
                    <option>Corporate Catering</option>
                    <option>Birthday Party Catering</option>
                    <option>Outdoor Event Catering</option>
                    <option>Catering Partner Onboarding</option>
                    <option>General Support</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#141917]">Message</label>
                  <textarea
                    rows={5}
                    required
                    minLength={10}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share your event details, guest count, or kitchen profile..."
                    className="w-full rounded-md border border-[#CDD4CF] px-3.5 py-2.5 text-sm focus:border-[#0F5132] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center gap-2 rounded-md bg-[#0F5132] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#0A3C25] disabled:opacity-60 transition-colors"
                >
                  {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                  Send Message
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function UnauthorizedPage() {
  return (
    <div className="flex min-h-[65vh] flex-col items-center justify-center px-4 text-center">
      <p className="font-mono-num text-xs font-medium text-[#B91C1C]">403 · Access Restricted</p>
      <h1 className="mt-2 font-display text-3xl font-semibold text-[#141917]">
        You don’t have access to this page
      </h1>
      <p className="mt-3 max-w-md text-sm text-[#5F6B66]">
        This route belongs to a different CaterPro role. Return home or sign in with an authorized account.
      </p>
      <div className="mt-6 flex gap-3">
        <Link to="/" className="rounded-md bg-[#0F5132] px-4 py-2 text-sm font-medium text-white">
          Return Home
        </Link>
        <Link to="/login" className="rounded-md border border-[#CDD4CF] px-4 py-2 text-sm font-medium text-[#141917]">
          Switch Account
        </Link>
      </div>
    </div>
  );
}

export function NotFoundPage() {
  return (
    <div className="flex min-h-[65vh] flex-col items-center justify-center px-4 text-center">
      <p className="font-mono-num text-xs font-medium text-[#0F5132]">404 · Page Not Found</p>
      <h1 className="mt-2 font-display text-3xl font-semibold text-[#141917]">
        We couldn’t find that page
      </h1>
      <p className="mt-3 max-w-md text-sm text-[#5F6B66]">
        The link may be outdated or moved. Explore our published catering packages or head back home.
      </p>
      <div className="mt-6 flex gap-3">
        <Link to="/" className="rounded-md bg-[#0F5132] px-4 py-2 text-sm font-medium text-white">
          Return Home
        </Link>
        <Link to="/packages" className="rounded-md border border-[#CDD4CF] px-4 py-2 text-sm font-medium text-[#141917]">
          View Packages
        </Link>
      </div>
    </div>
  );
}
