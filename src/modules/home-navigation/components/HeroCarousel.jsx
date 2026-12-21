import React, { useEffect, useState } from 'react';
import { HERO_SLIDES } from '../data/navigationData.js';
import { ChevronLeftIcon, ChevronRightIcon } from './Icons.jsx';

const AUTO_SLIDE_MS = 5000;

export function HeroCarousel({ onSelectCategory }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const slideCount = HERO_SLIDES.length;

  const goPrev = () => setActiveIndex((prev) => (prev - 1 + slideCount) % slideCount);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % slideCount);

  useEffect(() => {
    if (isPaused) return undefined;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slideCount);
    }, AUTO_SLIDE_MS);
    return () => window.clearInterval(timer);
  }, [isPaused, slideCount]);

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowLeft') {
      goPrev();
    } else if (event.key === 'ArrowRight') {
      goNext();
    }
  };

  return (
    <section
      className="hn-hero"
      aria-label="Featured promotions"
      aria-roledescription="carousel"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      onKeyDown={handleKeyDown}
    >
      <div
        className="hn-hero-track"
        style={{ transform: `translateX(-${activeIndex * 100}%)` }}
      >
        {HERO_SLIDES.map((slide, idx) => (
          <div
            key={slide.id}
            className="hn-hero-slide"
            aria-hidden={idx !== activeIndex}
          >
            <img
              src={slide.image}
              alt={slide.title}
              className="hn-hero-img"
              loading={idx === 0 ? 'eager' : 'lazy'}
            />
            <div className="hn-hero-overlay" style={{ background: slide.overlay }} />
            <div className="hn-hero-content">
              <span className="hn-hero-eyebrow">{slide.eyebrow}</span>
              <h2 className="hn-hero-title">{slide.title}</h2>
              <p className="hn-hero-subtitle">{slide.subtitle}</p>
              <button
                type="button"
                className="hn-hero-cta"
                tabIndex={idx === activeIndex ? 0 : -1}
                onClick={() => onSelectCategory(slide.category, slide.eyebrow)}
              >
                {slide.cta}
              </button>
            </div>
          </div>
        ))}
      </div>

      <button
        type="button"
        className="hn-hero-arrow hn-hero-arrow-prev"
        aria-label="Previous slide"
        onClick={goPrev}
      >
        <ChevronLeftIcon size={36} />
      </button>

      <button
        type="button"
        className="hn-hero-arrow hn-hero-arrow-next"
        aria-label="Next slide"
        onClick={goNext}
      >
        <ChevronRightIcon size={36} />
      </button>

      <div className="hn-hero-dots" role="tablist" aria-label="Slide controls">
        {HERO_SLIDES.map((slide, idx) => (
          <button
            key={slide.id}
            type="button"
            role="tab"
            aria-selected={idx === activeIndex}
            aria-label={`Go to slide ${idx + 1}: ${slide.eyebrow}`}
            className={`hn-hero-dot${idx === activeIndex ? ' is-active' : ''}`}
            onClick={() => setActiveIndex(idx)}
          />
        ))}
      </div>

      <div className="hn-hero-fade" />
    </section>
  );
}

export default HeroCarousel;
