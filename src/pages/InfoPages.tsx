import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ChevronDown, Clock, Mail, MapPin, Phone } from 'lucide-react';
import { ASSETS } from '../data/seedData';
import { directoryService } from '../services/directoryService';
import { useDirectory } from '../context/DirectoryContext';
import { ImageWithFallback } from '../components/ui/ImageWithFallback';

export function AboutPage() {
  return (
    <div className="py-10 lg:py-14">
      <div className="hf-container max-w-4xl">
        <p className="text-xs font-semibold text-[#F2542D] mb-2">ABOUT HOMEFIX DHAKA</p>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#14110F]">
          Bringing transparent pricing and verified reliability to home repair in Dhaka
        </h1>
        <p className="text-base text-[#6B645E] mt-4 leading-relaxed">
          Finding a dependable AC mechanic, electrician, or appliance technician in Dhaka shouldn’t depend on word-of-mouth guesswork or surprise visit fees. HomeFix pairs an open public directory of vetted local specialists with structured booking, OTP verification, upfront BDT rate ranges, and real service warranties.
        </p>

        <div className="mt-8 rounded-[24px] overflow-hidden border border-[#E8E2DA] aspect-[16/8] bg-[#F3E9DC]">
          <ImageWithFallback
            src={ASSETS.ctaWorkshop}
            alt="HomeFix Dhaka partner workshop team"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              title: 'NID & Skill Checked',
              body: 'Every Verified technician undergoes identity verification, reference checks, and tool inspection before accepting HomeFix jobs.',
            },
            {
              title: 'Fair BDT Rate Bounds',
              body: 'Admin-monitored price bounds protect households from overcharging while ensuring skilled mechanics earn fair compensation.',
            },
            {
              title: 'Built for Dhaka Homes',
              body: 'Bilingual English & Bangla experience, coverage across 18 neighborhoods, Cash on Delivery, and 15–60 day workmanship warranties.',
            },
          ].map((item) => (
            <div key={item.title} className="hf-card p-6">
              <h2 className="text-base font-bold text-[#14110F]">{item.title}</h2>
              <p className="text-sm text-[#6B645E] mt-2 leading-relaxed">{item.body}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap gap-3">
          <Link
            to="/explore"
            className="px-6 py-3 rounded-full text-sm font-semibold text-white bg-[#F2542D] hover:bg-[#D94323]"
          >
            Explore Verified Experts
          </Link>
          <Link
            to="/join-technician"
            className="px-6 py-3 rounded-full text-sm font-semibold text-[#14110F] border border-[#E8E2DA] bg-white hover:border-[#14110F]/40"
          >
            Join as Technician
          </Link>
        </div>
      </div>
    </div>
  );
}

export function ContactPage() {
  const { pushToast } = useDirectory();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Booking support');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [ticketId, setTicketId] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (message.trim().length < 10) {
      setError('Please enter at least 10 characters describing how we can help.');
      return;
    }
    setError('');
    const record = directoryService.recordDemoSubmission('contact', {
      name: name.trim(),
      email: email.trim(),
      topic,
      message: message.trim(),
    });
    setTicketId(record.id);
    pushToast(`Message sent (${record.id})`, 'success');
  };

  return (
    <div className="py-10 lg:py-14">
      <div className="hf-container max-w-5xl">
        <p className="text-xs font-semibold text-[#F2542D] mb-2">CONTACT DHAKA SUPPORT</p>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#14110F]">Get in touch with HomeFix</h1>
        <p className="text-base text-[#6B645E] mt-2">
          Questions about a booking, warranty revisit, or technician onboarding? Our Dhaka ops desk responds daily.
        </p>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 space-y-4">
            <div className="hf-card p-6 space-y-5 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#F2542D] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <div className="font-semibold text-[#14110F]">Dhaka Operations Office</div>
                  <p className="text-[#6B645E] mt-0.5">House 18, Road 27, Dhanmondi, Dhaka 1209</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-[#F2542D] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <div className="font-semibold text-[#14110F]">Customer Hotline</div>
                  <p className="text-[#6B645E] mt-0.5 tabular-nums">+880 9612-466334</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-[#F2542D] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <div className="font-semibold text-[#14110F]">Email Support</div>
                  <p className="text-[#6B645E] mt-0.5">support@homefixdhaka.com</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-[#F2542D] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <div className="font-semibold text-[#14110F]">Support Hours</div>
                  <p className="text-[#6B645E] mt-0.5">8:00 AM – 10:00 PM (7 days a week)</p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 hf-card p-6 sm:p-8">
            {ticketId ? (
              <div className="py-8 text-center">
                <div className="w-12 h-12 rounded-full bg-[#E6EFEA] text-[#0F5132] flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h2 className="text-xl font-bold text-[#14110F]">Message Received</h2>
                <p className="text-sm text-[#6B645E] mt-2">
                  Ticket <strong className="text-[#14110F] tabular-nums">{ticketId}</strong> has been logged. Our team will reply shortly.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-name" className="block text-xs font-semibold text-[#14110F] mb-1.5">
                      Your Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Full name"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E2DA] text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-email" className="block text-xs font-semibold text-[#14110F] mb-1.5">
                      Email Address
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E2DA] text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-topic" className="block text-xs font-semibold text-[#14110F] mb-1.5">
                    Topic
                  </label>
                  <select
                    id="contact-topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E2DA] bg-[#FAF8F5] text-sm"
                  >
                    <option>Booking support</option>
                    <option>Warranty claim help</option>
                    <option>Technician / Shop onboarding</option>
                    <option>Corporate / B2B maintenance</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="contact-msg" className="block text-xs font-semibold text-[#14110F] mb-1.5">
                    Message
                  </label>
                  <textarea
                    id="contact-msg"
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us how we can assist..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E2DA] text-sm"
                  />
                </div>

                {error && (
                  <p role="alert" className="text-xs font-medium text-[#D92D20]">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className="px-7 py-3 rounded-full text-sm font-semibold text-white bg-[#F2542D] hover:bg-[#D94323] transition-colors"
                >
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

export function FaqPage() {
  const faqs = directoryService.getGeneralFaqs();
  const categories = ['All', ...Array.from(new Set(faqs.map((f) => f.category)))];
  const [selectedCat, setSelectedCat] = useState('All');
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const visible = selectedCat === 'All' ? faqs : faqs.filter((f) => f.category === selectedCat);

  return (
    <div className="py-10 lg:py-14">
      <div className="hf-container max-w-3xl">
        <p className="text-xs font-semibold text-[#F2542D] mb-2">HELP CENTER</p>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#14110F]">Frequently Asked Questions</h1>
        <p className="text-base text-[#6B645E] mt-2">
          Clear answers on Dhaka pricing, direct vs. instant dispatch, verification, and service warranty.
        </p>

        <div className="mt-6 flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setSelectedCat(cat);
                setOpenIndex(0);
              }}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors ${
                selectedCat === cat
                  ? 'bg-[#14110F] text-white'
                  : 'bg-white border border-[#E8E2DA] text-[#6B645E] hover:text-[#14110F]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="mt-8 space-y-3">
          {visible.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={faq.question} className="hf-card overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full px-6 py-4 text-left flex items-center justify-between gap-4"
                >
                  <div>
                    <div className="text-[11px] font-semibold text-[#F2542D] mb-0.5">
                      {faq.category}
                    </div>
                    <span className="text-base font-semibold text-[#14110F]">{faq.question}</span>
                  </div>
                  <ChevronDown
                    className={`w-5 h-5 text-[#6B645E] shrink-0 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 pt-1 text-sm text-[#6B645E] leading-relaxed border-t border-[#E8E2DA]/60">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
