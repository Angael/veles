import { ChevronLeftIcon, ChevronRightIcon, ImageOffIcon } from 'lucide-react';
import { type KeyboardEvent, useLayoutEffect, useRef, useState } from 'react';
import css from './PhotoSwiper.module.css';
import { useI18n } from '@/lib/i18n/I18nProvider';

export type SwiperSlide = { alt: string; key: string; url: string | null };

type PhotoSwiperProps = {
  initialIndex: number;
  label: string;
  onIndexChange: (index: number) => void;
  slides: SwiperSlide[];
};

/**
 * Native scroll-snap carousel: touch swipes use the browser's own momentum, and arrow buttons
 * and keys step one photo. Reports the settled slide so captions and comparisons follow it.
 */
export function PhotoSwiper({ initialIndex, label, onIndexChange, slides }: PhotoSwiperProps) {
  const { t } = useI18n();
  const trackRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(initialIndex);

  useLayoutEffect(() => {
    const track = trackRef.current;
    if (track) {
      track.scrollLeft = initialIndex * track.clientWidth;
    }
    // Only the first position comes from props; afterwards the scroll position is the state.
  }, []);

  function handleScroll() {
    const track = trackRef.current;
    if (!track || track.clientWidth === 0) {
      return;
    }

    const next = Math.round(track.scrollLeft / track.clientWidth);
    if (next !== index && next >= 0 && next < slides.length) {
      setIndex(next);
      onIndexChange(next);
    }
  }

  function go(step: number) {
    const track = trackRef.current;
    const target = Math.min(Math.max(index + step, 0), slides.length - 1);
    if (!track || target === index) {
      return;
    }

    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    track.scrollTo({
      behavior: reduceMotion ? 'auto' : 'smooth',
      left: target * track.clientWidth,
    });
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      go(event.key === 'ArrowLeft' ? -1 : 1);
    }
  }

  return (
    <div className={css.root}>
      <div
        aria-label={label}
        aria-roledescription={t({ en: 'carousel', pl: 'karuzela' })}
        className={css.track}
        onKeyDown={handleKeyDown}
        onScroll={handleScroll}
        ref={trackRef}
        role='region'
        tabIndex={0}
      >
        {slides.map((slide, slideIndex) => (
          <div
            aria-hidden={slideIndex === index ? undefined : true}
            className={css.slide}
            key={slide.key}
          >
            {slide.url ? (
              <img
                alt={slide.alt}
                decoding='async'
                draggable={false}
                loading={Math.abs(slideIndex - initialIndex) <= 1 ? 'eager' : 'lazy'}
                src={slide.url}
              />
            ) : (
              <div aria-label={slide.alt} className={css.missing} role='img'>
                <ImageOffIcon aria-hidden='true' />
              </div>
            )}
          </div>
        ))}
      </div>
      {slides.length > 1 ? (
        <>
          <button
            aria-label={t({ en: 'Previous photo', pl: 'Poprzednie zdjęcie' })}
            className={css.arrow}
            data-side='start'
            disabled={index === 0}
            onClick={() => go(-1)}
            type='button'
          >
            <ChevronLeftIcon aria-hidden='true' />
          </button>
          <button
            aria-label={t({ en: 'Next photo', pl: 'Następne zdjęcie' })}
            className={css.arrow}
            data-side='end'
            disabled={index === slides.length - 1}
            onClick={() => go(1)}
            type='button'
          >
            <ChevronRightIcon aria-hidden='true' />
          </button>
          <span aria-live='polite' className={css.counter}>
            {index + 1} / {slides.length}
          </span>
        </>
      ) : null}
    </div>
  );
}
