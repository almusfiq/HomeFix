import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../../context/I18nContext';
import { useDirectory } from '../../context/DirectoryContext';
import { directoryService } from '../../services/directoryService';

export function Footer() {
  const { t } = useI18n();
  const { pushToast } = useDirectory();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    directoryService.recordDemoSubmission('newsletter', { email: cleaned });
    setSubscribed(true);
    setEmail('');
    pushToast('Subscribed to HomeFix Dhaka updates', 'success');
  };

  return (
    <footer className="bg-white border-t border-[#E8E2DA] mt-20">
      <div className="hf-container py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-[#E8E2DA]">
          <div className="lg:col-span-4 space-y-4">
            <Link
              to="/"
              className="text-xl font-bold tracking-tight text-[#14110F] inline-flex items-center gap-2"
            >
              <span
                className="inline-block w-2.5 h-2.5 rounded-sm bg-[#F2542D] rotate-45"
                aria-hidden="true"
              />
              {t('brand')}
            </Link>
            <p className="text-sm text-[#6B645E] leading-relaxed max-w-sm">
              {t('footerBlurb')}
            </p>
            <p className="text-xs text-[#6B645E]">
              House 18, Road 27, Dhanmondi, Dhaka 1209 · Support: 8:00 AM – 10:00 PM Daily
            </p>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-sm font-semibold text-[#14110F] mb-3.5">{t('footerExplore')}</h3>
            <ul className="space-y-2.5 text-sm text-[#6B645E]">
              <li><Link to="/explore" className="hover:text-[#14110F]">Find Experts</Link></li>
              <li><Link to="/services" className="hover:text-[#14110F]">All Services</Link></li>
              <li><Link to="/areas" className="hover:text-[#14110F]">Dhaka Areas</Link></li>
              <li><Link to="/pricing" className="hover:text-[#14110F]">Rate Card</Link></li>
              <li><Link to="/guides" className="hover:text-[#14110F]">Fix Guides</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-sm font-semibold text-[#14110F] mb-3.5">{t('footerBusiness')}</h3>
            <ul className="space-y-2.5 text-sm text-[#6B645E]">
              <li><Link to="/join-technician" className="hover:text-[#14110F]">Join as Technician</Link></li>
              <li><Link to="/register-shop" className="hover:text-[#14110F]">Register a Shop</Link></li>
              <li><Link to="/claim-profile" className="hover:text-[#14110F]">Claim a Profile</Link></li>
              <li><Link to="/how-it-works" className="hover:text-[#14110F]">How It Works</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-4">
            <h3 className="text-sm font-semibold text-[#14110F] mb-2">
              {t('footerNewsletterTitle')}
            </h3>
            <p className="text-sm text-[#6B645E] mb-4">{t('footerNewsletterSub')}</p>

            {subscribed ? (
              <div className="rounded-2xl bg-[#E6EFEA] text-[#0F5132] px-4 py-3 text-sm font-medium">
                You are subscribed. Look out for Dhaka seasonal appliance tips.
              </div>
            ) : (
              <form onSubmit={handleSubscribe} noValidate className="space-y-2">
                <div className="flex flex-col sm:flex-row gap-2">
                  <label htmlFor="footer-newsletter" className="sr-only">
                    Email address
                  </label>
                  <input
                    id="footer-newsletter"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t('footerNewsletterPlaceholder')}
                    className="flex-1 px-4 py-2.5 rounded-full border border-[#E8E2DA] bg-[#FAF8F5] text-sm text-[#14110F]"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-full text-sm font-semibold text-white bg-[#14110F] hover:bg-[#F2542D] transition-colors whitespace-nowrap shrink-0"
                  >
                    {t('footerSubscribe')}
                  </button>
                </div>
                {error && (
                  <p role="alert" className="text-xs text-[#D92D20] pl-2">
                    {error}
                  </p>
                )}
              </form>
            )}

            <div className="mt-5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#6B645E]">
              <Link to="/about" className="hover:text-[#14110F]">About</Link>
              <Link to="/contact" className="hover:text-[#14110F]">Contact</Link>
              <Link to="/faq" className="hover:text-[#14110F]">FAQ</Link>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6B645E]">
          <p>© {new Date().getFullYear()} HomeFix Dhaka. {t('footerRights')}</p>
          <div className="flex flex-wrap items-center gap-5">
            <Link to="/privacy" className="hover:text-[#14110F]">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-[#14110F]">Terms of Service</Link>
            <Link to="/warranty-policy" className="hover:text-[#14110F]">Refund & Warranty Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
