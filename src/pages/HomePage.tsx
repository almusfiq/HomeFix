import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  Search,
  ShieldCheck,
  Star,
  Wallet,
} from 'lucide-react';
import { ASSETS, PLATFORM_STATS } from '../data/seedData';
import { directoryService } from '../services/directoryService';
import { useI18n } from '../context/I18nContext';
import { useDirectory } from '../context/DirectoryContext';
import { ServiceCard } from '../components/ui/ServiceCard';
import { ExpertCard } from '../components/ui/ExpertCard';
import { GuideCard } from '../components/ui/GuideCard';
import { ImageWithFallback } from '../components/ui/ImageWithFallback';

const POPULAR_CHIPS = [
  { id: 'ac-repair', labelEn: 'AC Repair', labelBn: 'এসি রিপেয়ার' },
  { id: 'fridge', labelEn: 'Fridge', labelBn: 'ফ্রিজ' },
  { id: 'wifi-router', labelEn: 'Wi-Fi', labelBn: 'ওয়াই-ফাই' },
  { id: 'plumbing', labelEn: 'Plumbing', labelBn: 'প্লাম্বিং' },
  { id: 'electrical', labelEn: 'Electrical', labelBn: 'ইলেকট্রিক্যাল' },
];

export function HomePage() {
  const { lang, t } = useI18n();
  const { openQuickBook } = useDirectory();
  const navigate = useNavigate();

  const services = directoryService.getServices();
  const areas = directoryService.getAreas();
  const allListings = directoryService.getAllListings();
  const featuredListings = allListings
    .filter((item) => item.kind === 'technician')
    .sort((a, b) => b.rating - a.rating || b.jobsCompleted - a.jobsCompleted)
    .slice(0, 6);
  const guides = directoryService.getGuides().slice(0, 3);

  const [selectedService, setSelectedService] = useState('');
  const [selectedArea, setSelectedArea] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (selectedService) params.set('service', selectedService);
    if (selectedArea) params.set('area', selectedArea);
    const qs = params.toString();
    navigate(qs ? `/explore?${qs}` : '/explore');
  };

  const featuredServices = services.slice(0, 8);

  const trustItems = [
    {
      icon: BadgeCheck,
      title: t('trustVerifiedTitle'),
      desc: t('trustVerifiedDesc'),
    },
    {
      icon: Wallet,
      title: t('trustPricingTitle'),
      desc: t('trustPricingDesc'),
    },
    {
      icon: Star,
      title: t('trustReviewsTitle'),
      desc: t('trustReviewsDesc'),
    },
    {
      icon: ShieldCheck,
      title: t('trustWarrantyTitle'),
      desc: t('trustWarrantyDesc'),
    },
  ];

  const steps = [
    { number: '01.', title: t('step1Title'), desc: t('step1Desc') },
    { number: '02.', title: t('step2Title'), desc: t('step2Desc') },
    { number: '03.', title: t('step3Title'), desc: t('step3Desc') },
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="pt-10 pb-14 lg:pt-16 lg:pb-20">
        <div className="hf-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold mb-5">
                <span className="px-2.5 py-1 rounded-full bg-[#F3E9DC] text-[#F2542D] tracking-wide">
                  {t('heroBadge')}
                </span>
                <span className="text-[#6B645E] font-medium">{t('heroCount')}</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[3.35rem] font-bold text-[#14110F] leading-[1.1] max-w-2xl">
                {t('heroTitle')}
              </h1>

              <p className="mt-5 text-base sm:text-lg text-[#6B645E] leading-relaxed max-w-xl">
                {t('heroSubtitle')}
              </p>

              {/* Search Bar */}
              <form
                onSubmit={handleSearch}
                className="mt-8 bg-white border border-[#E8E2DA] rounded-[24px] sm:rounded-full p-2 shadow-[0_6px_24px_rgba(20,17,15,0.06)] flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
              >
                <div className="flex-1 min-w-0 px-3 py-1.5">
                  <label htmlFor="hero-service" className="block text-[11px] font-semibold text-[#6B645E]">
                    {t('searchServiceLabel')}
                  </label>
                  <select
                    id="hero-service"
                    value={selectedService}
                    onChange={(e) => setSelectedService(e.target.value)}
                    className="w-full bg-transparent text-sm font-medium text-[#14110F] focus:outline-none mt-0.5"
                  >
                    <option value="">{t('searchAllServices')}</option>
                    {services.map((svc) => (
                      <option key={svc.id} value={svc.id}>
                        {lang === 'bn' ? svc.nameBn : svc.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="hidden sm:block w-px h-8 bg-[#E8E2DA]" aria-hidden="true" />

                <div className="flex-1 min-w-0 px-3 py-1.5 border-t sm:border-t-0 border-[#E8E2DA]">
                  <label htmlFor="hero-area" className="block text-[11px] font-semibold text-[#6B645E]">
                    {t('searchAreaLabel')}
                  </label>
                  <select
                    id="hero-area"
                    value={selectedArea}
                    onChange={(e) => setSelectedArea(e.target.value)}
                    className="w-full bg-transparent text-sm font-medium text-[#14110F] focus:outline-none mt-0.5"
                  >
                    <option value="">{t('searchAllAreas')}</option>
                    {areas.map((area) => (
                      <option key={area.id} value={area.id}>
                        {lang === 'bn' ? area.nameBn : area.name}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full text-sm font-semibold text-white bg-[#F2542D] hover:bg-[#D94323] transition-colors whitespace-nowrap shrink-0"
                >
                  <Search className="w-4 h-4" aria-hidden="true" />
                  {t('searchButton')}
                </button>
              </form>

              {/* Popular Searches */}
              <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
                <span className="text-[#6B645E] font-medium mr-1">{t('popularSearches')}</span>
                {POPULAR_CHIPS.map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => navigate(`/explore?service=${chip.id}`)}
                    className="px-3.5 py-1.5 rounded-full bg-white border border-[#E8E2DA] text-[#14110F] font-medium hover:border-[#F2542D] hover:text-[#F2542D] transition-colors whitespace-nowrap"
                  >
                    {lang === 'bn' ? chip.labelBn : chip.labelEn}
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col">
              <div className="relative rounded-[24px] overflow-hidden border border-[#E8E2DA] bg-[#F3E9DC] aspect-[16/10] lg:aspect-auto lg:flex-1 shadow-[0_6px_24px_rgba(20,17,15,0.06)]">
                <ImageWithFallback
                  src={ASSETS.heroRepair}
                  alt="Verified HomeFix technician servicing a split AC in a sunlit Dhaka apartment"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent p-5 text-white">
                  <p className="text-xs font-medium text-white/85">
                    Dhanmondi · Gulshan · Uttara · Mirpur · 14 more areas
                  </p>
                  <p className="text-sm font-semibold mt-0.5">
                    45-min average arrival · 15–60 day service warranty
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Trust Row */}
          <div className="mt-12 pt-8 border-t border-[#E8E2DA] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {trustItems.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-[#F3E9DC] text-[#0F5132] flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h2 className="text-sm font-semibold text-[#14110F]">{item.title}</h2>
                    <p className="text-xs text-[#6B645E] mt-1 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Explore by Service */}
      <section className="py-14 lg:py-20 border-t border-[#E8E2DA]">
        <div className="hf-container">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#14110F]">
                {t('exploreByServiceTitle')}
              </h2>
              <p className="text-sm sm:text-base text-[#6B645E] mt-1.5">
                {t('exploreByServiceSub')}
              </p>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#F2542D] hover:text-[#D94323] whitespace-nowrap shrink-0"
            >
              {t('viewAllServices')}
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {featuredServices.map((service) => (
              <ServiceCard
                key={service.id}
                service={service}
                technicianCount={directoryService.getTechnicianCountForService(service.id)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Featured Technicians */}
      <section className="py-14 lg:py-20 border-t border-[#E8E2DA]">
        <div className="hf-container">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#14110F]">
                {t('featuredTitle')}
              </h2>
              <p className="text-sm sm:text-base text-[#6B645E] mt-1.5">{t('featuredSub')}</p>
            </div>
            <Link
              to="/explore"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#F2542D] hover:text-[#D94323] whitespace-nowrap shrink-0"
            >
              {t('viewAllExperts')}
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredListings.map((item) => (
              <ExpertCard key={item.id} item={item} />
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-14 lg:py-20 bg-[#F3E9DC]/65 border-y border-[#E8E2DA]">
        <div className="hf-container">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#14110F]">
                {t('howItWorksTitle')}
              </h2>
              <p className="text-sm sm:text-base text-[#6B645E] mt-1.5">{t('howItWorksSub')}</p>
            </div>
            <div className="flex items-center gap-3">
              <Link
                to="/how-it-works"
                className="text-sm font-semibold text-[#14110F] hover:text-[#F2542D] whitespace-nowrap"
              >
                Full walkthrough →
              </Link>
              <button
                type="button"
                onClick={() => openQuickBook({ mode: 'auto' })}
                className="px-4 py-2 rounded-full text-xs font-semibold text-white bg-[#F2542D] hover:bg-[#D94323] transition-colors whitespace-nowrap"
              >
                Instant Dispatch
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {steps.map((step) => (
              <div key={step.number} className="hf-card p-6 sm:p-7">
                <div className="text-sm font-bold text-[#F2542D] tabular-nums mb-3">
                  {step.number}
                </div>
                <h3 className="text-lg font-bold text-[#14110F]">{step.title}</h3>
                <p className="text-sm text-[#6B645E] mt-2 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Latest Fix Guides */}
      <section className="py-14 lg:py-20">
        <div className="hf-container">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#14110F]">
                {t('latestGuidesTitle')}
              </h2>
              <p className="text-sm sm:text-base text-[#6B645E] mt-1.5">{t('latestGuidesSub')}</p>
            </div>
            <Link
              to="/guides"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#F2542D] hover:text-[#D94323] whitespace-nowrap shrink-0"
            >
              {t('viewAllGuides')}
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {guides.map((guide) => (
              <GuideCard key={guide.id} guide={guide} />
            ))}
          </div>
        </div>
      </section>

      {/* Stats Row */}
      <section className="py-12 border-t border-[#E8E2DA]">
        <div className="hf-container">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {PLATFORM_STATS.map((stat) => (
              <div key={stat.labelEn} className="hf-card p-6 text-center">
                <div className="text-3xl sm:text-4xl font-bold text-[#14110F] tabular-nums">
                  {stat.value}
                </div>
                <div className="text-xs sm:text-sm text-[#6B645E] mt-1.5">
                  {lang === 'bn' ? stat.labelBn : stat.labelEn}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner for Technicians & Shops */}
      <section className="pt-8 pb-4">
        <div className="hf-container">
          <div className="rounded-[24px] overflow-hidden bg-[#14110F] text-white grid grid-cols-1 lg:grid-cols-12 items-stretch shadow-[0_6px_24px_rgba(20,17,15,0.12)]">
            <div className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-center">
              <p className="text-xs font-semibold text-[#F5A524] tracking-wide mb-3">
                FOR TECHNICIANS & REPAIR SHOPS
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold leading-tight">{t('ctaTitle')}</h2>
              <p className="text-sm sm:text-base text-white/75 mt-3 leading-relaxed">
                {t('ctaSubtitle')}
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  to="/join-technician"
                  className="px-6 py-3 rounded-full text-sm font-semibold text-white bg-[#F2542D] hover:bg-[#D94323] transition-colors whitespace-nowrap"
                >
                  {t('ctaJoinTech')}
                </Link>
                <Link
                  to="/register-shop"
                  className="px-6 py-3 rounded-full text-sm font-semibold text-white border border-white/25 hover:bg-white/10 transition-colors whitespace-nowrap"
                >
                  {t('ctaRegisterShop')}
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 min-h-[240px]">
              <ImageWithFallback
                src={ASSETS.ctaWorkshop}
                alt="Dhaka home repair workshop team reviewing bookings"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
