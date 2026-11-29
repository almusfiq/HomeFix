import { SearchX } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="hf-card p-10 text-center flex flex-col items-center justify-center">
      <div className="w-12 h-12 rounded-2xl bg-[#F3E9DC] text-[#F2542D] flex items-center justify-center mb-4">
        <SearchX className="w-6 h-6" aria-hidden="true" />
      </div>
      <h3 className="text-lg font-semibold text-[#14110F]">{title}</h3>
      <p className="text-sm text-[#6B645E] mt-1.5 max-w-md">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 px-5 py-2.5 rounded-full text-sm font-semibold text-white bg-[#F2542D] hover:bg-[#D94323] transition-colors"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
