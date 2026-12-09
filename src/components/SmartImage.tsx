import { useEffect, useState } from 'react';
import {
  Building2,
  Globe2,
  Home,
  Landmark,
  Maximize2,
  RotateCcw,
  ShieldCheck,
  Sprout,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';

interface SmartImageProps {
  primaryUrl: string;
  driveFileId: string;
  alt: string;
  title: string;
  subtitle?: string;
  className?: string;
  zoomable?: boolean;
}

function getFallbackIcon(id: string) {
  if (id.includes('10kHk8')) return Landmark;
  if (id.includes('1HWVqO')) return Sprout;
  if (id.includes('1nqu-t')) return Home;
  if (id.includes('1qftB1')) return ShieldCheck;
  if (id.includes('1tH10P')) return Globe2;
  return Building2;
}

export function SmartImage({
  primaryUrl,
  driveFileId,
  alt,
  title,
  subtitle,
  className = '',
  zoomable = true,
}: SmartImageProps) {
  const [stage, setStage] = useState<'primary' | 'lh3' | 'fallback'>('primary');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);

  const currentSrc =
    stage === 'primary'
      ? primaryUrl
      : stage === 'lh3'
      ? `https://lh3.googleusercontent.com/d/${driveFileId}=w1600`
      : '';

  const FallbackIcon = getFallbackIcon(driveFileId);

  useEffect(() => {
    if (!isFullscreen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsFullscreen(false);
      } else if (e.key === '+' || e.key === '=') {
        setZoomLevel((z) => Math.min(3, Number((z + 0.5).toFixed(1))));
      } else if (e.key === '-') {
        setZoomLevel((z) => Math.max(1, Number((z - 0.5).toFixed(1))));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [isFullscreen]);

  const openFullscreen = () => {
    if (!zoomable || stage === 'fallback') return;
    setZoomLevel(1);
    setIsFullscreen(true);
  };

  if (stage === 'fallback') {
    return (
      <div
        className={`flex aspect-video w-full flex-col items-center justify-center rounded-2xl border border-black/[0.08] bg-gradient-to-br from-[#F2F5FA] via-[#FFFFFF] to-[#EBF1FA] p-6 text-center ${className}`}
      >
        <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0071E3]/10 text-[#0071E3]">
          <FallbackIcon className="h-7 w-7" aria-hidden="true" />
        </div>
        <p className="text-base font-semibold text-[#1D1D1F] sm:text-lg">{title}</p>
        {subtitle && <p className="mt-1 text-xs text-[#6E6E73]">{subtitle}</p>}
      </div>
    );
  }

  return (
    <>
      <div
        className={`group relative overflow-hidden rounded-2xl border border-black/[0.08] bg-white ${className}`}
      >
        {zoomable ? (
          <button
            type="button"
            onClick={openFullscreen}
            aria-label={`กดเพื่อขยายภาพ ${title} แบบเต็มหน้าจอ`}
            className="relative block w-full cursor-zoom-in focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071E3]"
          >
            <img
              src={currentSrc}
              alt={alt}
              referrerPolicy="no-referrer"
              loading="lazy"
              onError={() => {
                if (stage === 'primary') {
                  setStage('lh3');
                } else {
                  setStage('fallback');
                }
              }}
              className="aspect-video w-full bg-white object-contain transition-transform duration-200 group-hover:scale-[1.01]"
            />
            <span className="pointer-events-none absolute right-3 bottom-3 flex items-center gap-1.5 rounded-xl bg-black/70 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm transition-opacity group-hover:bg-black/85">
              <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>กดขยายเต็มจอ</span>
            </span>
          </button>
        ) : (
          <img
            src={currentSrc}
            alt={alt}
            referrerPolicy="no-referrer"
            loading="lazy"
            onError={() => {
              if (stage === 'primary') {
                setStage('lh3');
              } else {
                setStage('fallback');
              }
            }}
            className="aspect-video w-full bg-white object-contain"
          />
        )}
      </div>

      {/* Fullscreen Zoom Lightbox Modal */}
      {isFullscreen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`ขยายภาพ ${title}`}
          className="fixed inset-0 z-50 flex flex-col bg-black/92 backdrop-blur-md"
          style={{
            paddingTop: 'max(env(safe-area-inset-top, 0px), 12px)',
            paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 12px)',
          }}
        >
          {/* Top Toolbar */}
          <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3 text-white sm:px-6">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold sm:text-base">{title}</p>
              <p className="text-xs text-white/65 tabular-nums">
                อัตราการขยาย {Math.round(zoomLevel * 100)}% · แตะปุ่ม + / - เพื่อซูมดูรายละเอียด
              </p>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setZoomLevel((z) => Math.max(1, Number((z - 0.5).toFixed(1))))}
                disabled={zoomLevel <= 1}
                aria-label="ย่อภาพ"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-white/10 text-white transition-colors hover:bg-white/20 disabled:opacity-40"
              >
                <ZoomOut className="h-5 w-5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => setZoomLevel(1)}
                aria-label="ขนาดปกติ 100%"
                className="flex min-h-[44px] items-center gap-1 rounded-xl bg-white/10 px-3 text-xs font-medium text-white transition-colors hover:bg-white/20"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">รีเซ็ต</span>
              </button>

              <button
                type="button"
                onClick={() => setZoomLevel((z) => Math.min(3, Number((z + 0.5).toFixed(1))))}
                disabled={zoomLevel >= 3}
                aria-label="ขยายภาพ"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-white/10 text-white transition-colors hover:bg-white/20 disabled:opacity-40"
              >
                <ZoomIn className="h-5 w-5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => setIsFullscreen(false)}
                aria-label="ปิดภาพเต็มหน้าจอ"
                className="ml-1 flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-white text-[#1D1D1F] transition-colors hover:bg-white/90"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Scrollable / Pan-friendly Image Viewport */}
          <div
            onClick={(e) => {
              if (e.target === e.currentTarget && zoomLevel === 1) {
                setIsFullscreen(false);
              }
            }}
            className="flex flex-1 items-center justify-center overflow-auto p-4 sm:p-8"
          >
            <img
              src={currentSrc}
              alt={alt}
              referrerPolicy="no-referrer"
              onClick={() =>
                setZoomLevel((z) => (z < 2 ? 2 : 1))
              }
              style={{
                width: `${zoomLevel * 100}%`,
                maxWidth: zoomLevel === 1 ? '100%' : 'none',
                maxHeight: zoomLevel === 1 ? '100%' : 'none',
              }}
              className={`rounded-xl bg-white object-contain shadow-2xl transition-all duration-200 ${
                zoomLevel < 2 ? 'cursor-zoom-in' : 'cursor-zoom-out'
              }`}
            />
          </div>
        </div>
      )}
    </>
  );
}
