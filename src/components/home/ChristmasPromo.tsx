import { useEffect, useState } from 'react';
import { openQuote } from '../../lib/quote';
import { PHOTOS } from './content';

const SLIDES = [
  { src: PHOTOS.livingRoom, alt: 'Clean living room ready for family at Christmas' },
  { src: PHOTOS.kitchen, alt: 'Spotless kitchen cleaned by Dany Clean Pro' },
  { src: PHOTOS.bedroom, alt: 'Fresh bedroom ready for guests' },
];

export default function ChristmasPromo() {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % SLIDES.length), 3500);
    return () => window.clearInterval(timer);
  }, []);
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[#7a1020] via-[#031a33] to-[#0b3d2e] px-5 py-14 text-center text-white">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-3 text-[18px] tracking-[0.6em] text-white/80">❄ ❄ ❄ ❄ ❄</div>
      <p className="mt-4 text-[15px] font-bold uppercase tracking-[0.25em] text-[#ffd166]">🎄 Christmas Special 🎁</p>
      <h2 className="mx-auto mt-3 max-w-[760px] text-[28px] font-bold leading-tight sm:text-[38px]">
        Everyone knows how stressful it is to get the house ready for family.
      </h2>
      <p className="mx-auto mt-4 max-w-[640px] text-[17px] leading-[1.7] text-white/85">
        Book your first regular cleaning and get the oven-inside cleaning as our gift. First regular cleaning from $150, no judgment, just a clean home.
      </p>
      <div className="relative mx-auto mt-8 aspect-[4/3] w-full max-w-[760px] overflow-hidden rounded-3xl shadow-[0_24px_60px_-20px_rgba(0,0,0,0.6)]">
        {SLIDES.map((slide, i) => (
          <img key={slide.src} src={slide.src} alt={slide.alt} loading={i === 0 ? 'eager' : 'lazy'}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${i === index ? 'opacity-100' : 'opacity-0'}`} />
        ))}
      </div>
      <div className="mt-5 flex justify-center gap-2">
        {SLIDES.map((slide, i) => (
          <button key={slide.src} type="button" aria-label={`Show image ${i + 1}`} onClick={() => setIndex(i)}
            className={`h-2.5 rounded-full transition-all ${i === index ? 'w-8 bg-white' : 'w-2.5 bg-white/40'}`} />
        ))}
      </div>
      <button type="button" onClick={() => openQuote()}
        className="mt-7 inline-flex h-[56px] min-w-[240px] items-center justify-center rounded-full bg-[#c1121f] px-9 text-[14px] font-bold uppercase tracking-[0.12em] text-white ring-4 ring-[#ffd166]/60 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.45)] transition hover:bg-[#eef5ff] active:scale-[0.98]">
        Get My Free Quote
      </button>
      <p className="mt-4 text-[13px] text-white/65">Only a few spots left before Christmas. Message us, we reply within minutes during business hours.</p>
    </section>
  );
}
