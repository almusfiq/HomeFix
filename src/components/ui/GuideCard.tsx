import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { FixGuide } from '../../types/models';
import { useI18n } from '../../context/I18nContext';
import { ImageWithFallback } from './ImageWithFallback';

interface GuideCardProps {
  guide: FixGuide;
}

const TONE_CLASSES: Record<FixGuide['accentTone'], string> = {
  warm: 'bg-[#F3E9DC] text-[#14110F]',
  forest: 'bg-[#E6EFEA] text-[#0F5132]',
  slate: 'bg-[#ECEEEB] text-[#14110F]',
  amber: 'bg-[#FBF1DF] text-[#7A4B00]',
};

export function GuideCard({ guide }: GuideCardProps) {
  const { lang } = useI18n();
  const title = lang === 'bn' ? guide.titleBn : guide.title;
  const category = lang === 'bn' ? guide.categoryBn : guide.category;
  const areaLabel = lang === 'bn' ? guide.areaLabelBn : guide.areaLabel;
  const excerpt = lang === 'bn' ? guide.excerptBn : guide.excerpt;

  return (
    <Link
      to={`/guides/${guide.slug}`}
      className="group hf-card overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5"
    >
      {guide.coverUrl ? (
        <div className="aspect-[16/10] bg-[#F3E9DC] overflow-hidden">
          <ImageWithFallback
            src={guide.coverUrl}
            alt={title}
            fallbackLabel={category}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </div>
      ) : (
        <div
          className={`aspect-[16/10] p-6 flex flex-col justify-between ${TONE_CLASSES[guide.accentTone]}`}
        >
          <span className="text-xs font-semibold tracking-wide opacity-80">
            {category} · {areaLabel}
          </span>
          <p className="text-xl font-bold leading-snug line-clamp-3">{title}</p>
        </div>
      )}

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-[#6B645E] mb-2">
            <span className="font-medium text-[#14110F]">{category}</span>
            <span aria-hidden="true">·</span>
            <span>{areaLabel}</span>
          </div>

          <h3 className="text-lg font-semibold text-[#14110F] group-hover:text-[#F2542D] transition-colors leading-snug">
            {title}
          </h3>

          <p className="text-sm text-[#6B645E] mt-2 line-clamp-3 leading-relaxed">
            {excerpt}
          </p>
        </div>

        <div className="pt-3 border-t border-[#E8E2DA] flex items-center justify-between text-xs text-[#6B645E] tabular-nums">
          <span>
            {guide.readMinutes} min read · {guide.publishedAt}
          </span>
          <span className="inline-flex items-center gap-1 font-semibold text-[#14110F] group-hover:text-[#F2542D] transition-colors">
            Read
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </span>
        </div>
      </div>
    </Link>
  );
}
