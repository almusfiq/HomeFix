import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Lightbulb } from 'lucide-react';
import { directoryService } from '../services/directoryService';
import { useI18n } from '../context/I18nContext';
import { useDirectory } from '../context/DirectoryContext';
import { ImageWithFallback } from '../components/ui/ImageWithFallback';
import { GuideCard } from '../components/ui/GuideCard';
import { NotFoundPage } from './LegalPages';

export function GuideDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { lang } = useI18n();
  const { openQuickBook } = useDirectory();

  const guide = slug ? directoryService.getGuideBySlug(slug) : undefined;
  if (!guide) return <NotFoundPage />;

  const relatedService = directoryService.getServiceById(guide.relatedServiceId);
  const otherGuides = directoryService
    .getGuides()
    .filter((g) => g.id !== guide.id)
    .slice(0, 3);

  const title = lang === 'bn' ? guide.titleBn : guide.title;
  const excerpt = lang === 'bn' ? guide.excerptBn : guide.excerpt;

  return (
    <div className="py-10 lg:py-14">
      <div className="hf-container">
        <Link
          to="/guides"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#6B645E] hover:text-[#14110F] mb-6"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          All Fix Guides
        </Link>

        <article className="max-w-3xl mx-auto">
          <div className="text-xs font-medium text-[#6B645E] flex flex-wrap items-center gap-2 mb-3">
            <span className="font-semibold text-[#F2542D]">
              {lang === 'bn' ? guide.categoryBn : guide.category}
            </span>
            <span aria-hidden="true">·</span>
            <span>{lang === 'bn' ? guide.areaLabelBn : guide.areaLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{guide.readMinutes} min read</span>
            <span aria-hidden="true">·</span>
            <span>{guide.publishedAt}</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold text-[#14110F] leading-tight">
            {title}
          </h1>

          <p className="text-base sm:text-lg text-[#6B645E] mt-4 leading-relaxed">{excerpt}</p>

          <div className="mt-5 pb-6 border-b border-[#E8E2DA] text-sm">
            <span className="font-semibold text-[#14110F]">{guide.authorName}</span>
            <span className="text-[#6B645E]"> — {guide.authorRole}</span>
          </div>

          {guide.coverUrl && (
            <div className="mt-7 rounded-[20px] overflow-hidden border border-[#E8E2DA] aspect-[16/9] bg-[#F3E9DC]">
              <ImageWithFallback
                src={guide.coverUrl}
                alt={title}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div className="mt-8 space-y-8">
            {guide.sections.map((section) => (
              <section key={section.heading}>
                <h2 className="text-xl font-bold text-[#14110F]">{section.heading}</h2>
                <p className="text-base text-[#14110F]/85 mt-2.5 leading-relaxed">
                  {section.body}
                </p>
                {section.tip && (
                  <div className="mt-4 rounded-2xl bg-[#F3E9DC]/75 border border-[#E8E2DA] p-4 flex items-start gap-3 text-sm text-[#14110F]">
                    <Lightbulb className="w-5 h-5 text-[#F2542D] shrink-0 mt-0.5" aria-hidden="true" />
                    <p className="leading-relaxed">
                      <strong>Technician Tip:</strong> {section.tip}
                    </p>
                  </div>
                )}
              </section>
            ))}
          </div>

          {relatedService && (
            <div className="mt-10 hf-card p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#FAF8F5]">
              <div>
                <div className="text-xs font-semibold text-[#F2542D]">NEED A PRO FOR THIS?</div>
                <h3 className="text-lg font-bold text-[#14110F] mt-1">
                  Book Verified {relatedService.name} in Dhaka
                </h3>
                <p className="text-xs text-[#6B645E] mt-1">
                  Upfront BDT rate card · {relatedService.warrantyDays}-day service warranty
                </p>
              </div>
              <button
                type="button"
                onClick={() => openQuickBook({ mode: 'auto', serviceId: relatedService.id })}
                className="px-5 py-3 rounded-full text-sm font-semibold text-white bg-[#F2542D] hover:bg-[#D94323] whitespace-nowrap shrink-0"
              >
                Book Now
              </button>
            </div>
          )}
        </article>

        <section className="mt-16 pt-12 border-t border-[#E8E2DA]">
          <h2 className="text-2xl font-bold text-[#14110F] mb-6">More Fix Guides</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {otherGuides.map((g) => (
              <GuideCard key={g.id} guide={g} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
