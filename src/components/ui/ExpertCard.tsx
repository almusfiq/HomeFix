import { Link } from 'react-router-dom';
import { Bookmark, CheckCircle2, Clock, GitCompare, MapPin, Star, Store } from 'lucide-react';
import type { DirectoryListingItem } from '../../types/models';
import { useI18n } from '../../context/I18nContext';
import { useDirectory } from '../../context/DirectoryContext';
import { directoryService } from '../../services/directoryService';
import { formatBDT, getPriceLevelSymbol } from '../../utils/directoryFilters';
import { ImageWithFallback } from './ImageWithFallback';

interface ExpertCardProps {
  item: DirectoryListingItem;
  layout?: 'grid' | 'list';
}

export function ExpertCard({ item, layout = 'grid' }: ExpertCardProps) {
  const { lang, t } = useI18n();
  const { isSaved, toggleSave, isCompared, toggleCompare, openQuickBook } = useDirectory();

  const area = directoryService.getAreaById(item.primaryAreaId);
  const displayName = lang === 'bn' ? item.nameBn : item.name;
  const displaySpecialty = lang === 'bn' ? item.specialtyBn : item.specialty;
  const displayTagline = lang === 'bn' ? item.taglineBn : item.tagline;
  const displayArea = area ? (lang === 'bn' ? area.nameBn : area.name) : item.primaryAreaId;

  const profilePath =
    item.kind === 'shop' ? `/shops/${item.slugOrId}` : `/technicians/${item.slugOrId}`;
  const saved = isSaved(item.id);
  const compared = isCompared(item.id);

  if (layout === 'list') {
    return (
      <article className="hf-card p-5 transition-transform duration-200 hover:-translate-y-0.5">
        <div className="flex flex-col sm:flex-row gap-5 items-stretch">
          <Link
            to={profilePath}
            className="sm:w-52 h-44 sm:h-auto shrink-0 rounded-[14px] overflow-hidden bg-[#F3E9DC] block"
          >
            <ImageWithFallback
              src={item.photoUrl}
              alt={`${displayName} — ${displaySpecialty}`}
              fallbackLabel={displayName}
              className="w-full h-full object-cover"
            />
          </Link>

          <div className="flex-1 min-w-0 flex flex-col justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B645E] mb-1.5">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="font-medium text-[#14110F]">{displaySpecialty}</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#6B645E]" aria-hidden="true" />
                    {displayArea}
                    {item.areaIds.length > 1 && ` +${item.areaIds.length - 1}`}
                  </span>
                  {item.kind === 'shop' && item.staffCount && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <Store className="w-3.5 h-3.5" aria-hidden="true" />
                        {item.staffCount} staff
                      </span>
                    </>
                  )}
                </div>

                {item.isVerified && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F5132]">
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    {t('verified')}
                  </span>
                )}
              </div>

              <Link to={profilePath} className="group inline-block">
                <h3 className="text-lg font-semibold text-[#14110F] group-hover:text-[#F2542D] transition-colors">
                  {displayName}
                </h3>
              </Link>

              <p className="text-sm text-[#6B645E] mt-1 line-clamp-2">{displayTagline}</p>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-3 text-sm tabular-nums">
                <span className="inline-flex items-center gap-1 font-semibold text-[#14110F]">
                  <Star className="w-4 h-4 fill-[#F5A524] text-[#F5A524]" aria-hidden="true" />
                  {item.rating.toFixed(1)}
                  <span className="font-normal text-[#6B645E]">({item.ratingCount})</span>
                </span>
                <span className="text-[#E8E2DA]" aria-hidden="true">·</span>
                <span className="font-medium text-[#14110F]">{getPriceLevelSymbol(item.priceLevel)}</span>
                <span className="text-[#E8E2DA]" aria-hidden="true">·</span>
                <span className="text-[#6B645E]">
                  {t('fromPrice')} <strong className="text-[#14110F]">{formatBDT(item.startingPrice)}</strong>
                </span>
                <span className="text-[#E8E2DA]" aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-[#6B645E]">
                  <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                  ~{item.responseMinutes} {t('minReply')}
                </span>
                <span className="text-[#E8E2DA]" aria-hidden="true">·</span>
                <span className={item.isOnline ? 'text-[#0F5132] font-medium' : 'text-[#6B645E]'}>
                  {item.isOnline ? t('onlineNow') : t('offline')}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#E8E2DA]">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleSave(item.id, displayName)}
                  aria-label={`${saved ? 'Remove' : 'Save'} ${displayName}`}
                  aria-pressed={saved}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                    saved
                      ? 'bg-[#F3E9DC] border-[#14110F]/20 text-[#14110F]'
                      : 'bg-white border-[#E8E2DA] text-[#6B645E] hover:text-[#14110F] hover:border-[#14110F]/30'
                  }`}
                >
                  <Bookmark className={`w-3.5 h-3.5 ${saved ? 'fill-[#F2542D] text-[#F2542D]' : ''}`} aria-hidden="true" />
                  {saved ? t('saved') : t('save')}
                </button>
                <button
                  type="button"
                  onClick={() => toggleCompare(item.id, displayName)}
                  aria-label={`Compare ${displayName}`}
                  aria-pressed={compared}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                    compared
                      ? 'bg-[#14110F] border-[#14110F] text-white'
                      : 'bg-white border-[#E8E2DA] text-[#6B645E] hover:text-[#14110F] hover:border-[#14110F]/30'
                  }`}
                >
                  <GitCompare className="w-3.5 h-3.5" aria-hidden="true" />
                  {compared ? t('comparing') : t('compare')}
                </button>
              </div>

              <div className="flex items-center gap-2">
                <Link
                  to={profilePath}
                  className="px-4 py-2 rounded-full text-xs font-semibold text-[#14110F] border border-[#E8E2DA] hover:border-[#14110F]/40 transition-colors whitespace-nowrap shrink-0"
                >
                  {t('viewProfile')}
                </Link>
                <button
                  type="button"
                  onClick={() =>
                    openQuickBook({
                      mode: 'direct',
                      entityKind: item.kind,
                      entityId: item.id,
                      entityName: displayName,
                      serviceId: item.serviceIds[0],
                      areaId: item.primaryAreaId,
                    })
                  }
                  className="px-4 py-2 rounded-full text-xs font-semibold text-white bg-[#F2542D] hover:bg-[#D94323] transition-colors whitespace-nowrap shrink-0"
                >
                  {t('bookNow')}
                </button>
              </div>
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="hf-card overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5">
      <Link to={profilePath} className="relative block aspect-[4/3] bg-[#F3E9DC] overflow-hidden">
        <ImageWithFallback
          src={item.photoUrl}
          alt={`${displayName} — ${displaySpecialty}`}
          fallbackLabel={displayName}
          className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.03]"
        />
      </Link>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-[#6B645E] mb-1.5">
            <span className="truncate font-medium text-[#14110F]">{displaySpecialty}</span>
            {item.isVerified && (
              <span className="inline-flex items-center gap-1 font-semibold text-[#0F5132] shrink-0">
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                {t('verified')}
              </span>
            )}
          </div>

          <Link to={profilePath} className="group block">
            <h3 className="text-lg font-semibold text-[#14110F] group-hover:text-[#F2542D] transition-colors truncate">
              {displayName}
            </h3>
          </Link>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-1.5 text-sm tabular-nums">
            <span className="inline-flex items-center gap-1 font-semibold text-[#14110F]">
              <Star className="w-4 h-4 fill-[#F5A524] text-[#F5A524]" aria-hidden="true" />
              {item.rating.toFixed(1)}
              <span className="font-normal text-[#6B645E]">({item.ratingCount})</span>
            </span>
            <span className="text-[#6B645E]" aria-hidden="true">·</span>
            <span className="font-medium text-[#14110F]">{getPriceLevelSymbol(item.priceLevel)}</span>
            <span className="text-[#6B645E]" aria-hidden="true">·</span>
            <span className="text-[#6B645E] truncate">{displayArea}</span>
          </div>

          <p className="text-sm text-[#6B645E] mt-2.5 line-clamp-2 leading-relaxed">
            {displayTagline}
          </p>
        </div>

        <div className="pt-3.5 border-t border-[#E8E2DA] flex items-center justify-between gap-2">
          <div className="text-xs text-[#6B645E] tabular-nums min-w-0">
            <div className="whitespace-nowrap">
              {t('fromPrice')}{' '}
              <strong className="text-[#14110F] text-sm">{formatBDT(item.startingPrice)}</strong>
            </div>
            <div
              className={`whitespace-nowrap truncate mt-0.5 ${
                item.isOnline ? 'text-[#0F5132] font-medium' : 'text-[#6B645E]'
              }`}
            >
              {item.isOnline ? t('onlineNow') : t('offline')}
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => toggleSave(item.id, displayName)}
              aria-label={`${saved ? 'Remove' : 'Save'} ${displayName}`}
              aria-pressed={saved}
              className={`p-1.5 rounded-full border transition-colors ${
                saved
                  ? 'bg-[#F3E9DC] border-[#14110F]/20 text-[#F2542D]'
                  : 'bg-white border-[#E8E2DA] text-[#6B645E] hover:text-[#14110F]'
              }`}
            >
              <Bookmark className={`w-3.5 h-3.5 ${saved ? 'fill-[#F2542D]' : ''}`} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => toggleCompare(item.id, displayName)}
              aria-label={`Compare ${displayName}`}
              aria-pressed={compared}
              className={`p-1.5 rounded-full border transition-colors ${
                compared
                  ? 'bg-[#14110F] border-[#14110F] text-white'
                  : 'bg-white border-[#E8E2DA] text-[#6B645E] hover:text-[#14110F]'
              }`}
            >
              <GitCompare className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <Link
              to={profilePath}
              className="px-3 py-1.5 rounded-full text-xs font-semibold text-white bg-[#14110F] hover:bg-[#F2542D] transition-colors whitespace-nowrap shrink-0"
            >
              {t('viewProfile')}
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
