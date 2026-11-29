import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import type { Service } from '../../types/models';
import { useI18n } from '../../context/I18nContext';
import { formatBDT } from '../../utils/directoryFilters';
import { ServiceIcon } from './ServiceIcon';

interface ServiceCardProps {
  service: Service;
  technicianCount: number;
}

export function ServiceCard({ service, technicianCount }: ServiceCardProps) {
  const { lang, t } = useI18n();
  const title = lang === 'bn' ? service.nameBn : service.name;
  const category = lang === 'bn' ? service.categoryBn : service.category;

  return (
    <Link
      to={`/services/${service.slug}`}
      className="group hf-card p-5 flex flex-col justify-between gap-4 transition-transform duration-200 hover:-translate-y-0.5 hover:border-[#14110F]/25"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="w-11 h-11 rounded-2xl bg-[#F3E9DC] text-[#14110F] flex items-center justify-center shrink-0 group-hover:bg-[#F2542D] group-hover:text-white transition-colors">
          <ServiceIcon name={service.icon} className="w-5 h-5" />
        </div>
        <ArrowUpRight
          className="w-4 h-4 text-[#6B645E] group-hover:text-[#F2542D] transition-colors shrink-0"
          aria-hidden="true"
        />
      </div>

      <div>
        <div className="text-xs text-[#6B645E] mb-1">{category}</div>
        <h3 className="text-base font-semibold text-[#14110F] group-hover:text-[#F2542D] transition-colors">
          {title}
        </h3>
        <div className="mt-2 flex items-center gap-2 text-xs text-[#6B645E] tabular-nums">
          <span>
            {technicianCount} {t('expertsCount')}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {t('fromPrice')} <strong className="text-[#14110F]">{formatBDT(service.basePrice)}</strong>
          </span>
        </div>
      </div>
    </Link>
  );
}
