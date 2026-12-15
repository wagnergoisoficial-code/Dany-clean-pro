import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Check, Phone } from 'lucide-react';
import SiteContainer from '../components/home/SiteContainer';
import { openQuote } from '../lib/quote';

const PHONE = '(218) 357-5938';

export const CITIES = {
  cheshire: {
    name: 'Cheshire',
    slug: 'house-cleaning-cheshire-ct',
    intro:
      'Cheshire families keep full calendars — school runs, work, weekends that fill up fast. Our trained team cleans Cheshire homes on a weekly, biweekly or monthly rhythm, so the house is ready before guests arrive and calm when you walk in after a long day.',
    detail:
      'From homes near Cheshire High School to quiet streets off Route 10, we clean kitchens, bathrooms, bedrooms and living areas with care for wood floors, stone counters and the details busy families notice first.',
  },
  avon: {
    name: 'Avon',
    slug: 'house-cleaning-avon-ct',
    intro:
      'Avon homes deserve the same care you put into choosing them. Dany Clean Pro provides maid service in Avon, CT for busy professionals and families who would rather spend their weekends in the Farmington Valley than scrubbing bathrooms.',
    detail:
      'Whether your home is near Avon Old Farms, along Route 44 or in a quiet cul-de-sac, our team follows a consistent checklist every visit: kitchen, bathrooms, floors, dusting and the finishing touches that make a house feel cared for.',
  },
  farmington: {
    name: 'Farmington',
    slug: 'house-cleaning-farmington-ct',
    intro:
      'In Farmington, between work, school and family life, cleaning is usually the first thing pushed to "later". Our house cleaning service in Farmington, CT gives you that time back with recurring visits you can count on.',
    detail:
      'We clean homes across Farmington and Unionville — historic houses with delicate surfaces and newer family homes alike — always with no judgment about how the house looks today. We start where you are.',
  },
  southington: {
    name: 'Southington',
    slug: 'house-cleaning-southington-ct',
    intro:
      'Southington families trust Dany Clean Pro for reliable house cleaning that fits real life: weekly, biweekly or monthly visits, the same careful standard every time, and friendly communication by message.',
    detail:
      'From Plantsville to Milldale and the neighborhoods around Southington High School, our team cleans kitchens, bathrooms, bedrooms and living spaces — and we gift you the oven-inside cleaning on your first regular cleaning.',
  },
} as const;

export type CityKey = keyof typeof CITIES;

const PRICES = [
  ['1 bedroom', '$150'],
  ['2 bedrooms', '$170'],
  ['3 bedrooms', '$230'],
  ['4 bedrooms', '$290'],
  ['5+ bedrooms', '$360'],
];

const SERVICES = [
  'Recurring house cleaning — weekly, biweekly or monthly',
  'Deep cleaning for a full reset of the home',
  'Move-in and move-out cleaning',
  'Kitchen and bathroom detailing, floors, dusting and more',
];

function setMeta(name: string, content: string) {
  let el = document.querySelector<HTMLMetaElement>(`meta[name="${name}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.name = name;
    document.head.appendChild(el);
  }
  el.content = content;
}

export default function CityPage({ city }: { city: CityKey }) {
  const c = CITIES[city];

  useEffect(() => {
    document.title = `House Cleaning in ${c.name}, CT | Dany Clean Pro`;
    setMeta(
      'description',
      `House cleaning and maid service in ${c.name}, CT. First regular cleaning from $150 with oven-inside cleaning as our gift. Recurring cleaning from $100/week. Final price confirmed by photos or a quick visit. Call ${PHONE}.`,
    );
    setMeta(
      'keywords',
      `house cleaning ${c.name} CT, maid service ${c.name} CT, house cleaners ${c.name}, deep cleaning ${c.name} CT, biweekly house cleaning ${c.name}`,
    );
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.text = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'HouseCleaningService',
      name: 'Dany Clean Pro',
      telephone: PHONE,
      url: `https://danycleanpro.com/${c.slug}`,
      areaServed: { '@type': 'City', name: `${c.name}, CT` },
      priceRange: '$$',
    });
    document.head.appendChild(script);
    return () => {
      script.remove();
    };
  }, [c]);

  return (
    <div className="font-site">
      <section className="bg-site-deep pb-[70px] pt-[50px] lg:pb-[90px] lg:pt-[70px]">
        <SiteContainer className="text-center">
          <h1 className="text-[34px] font-bold leading-tight text-white lg:text-[48px]">
            House Cleaning in {c.name}, CT
          </h1>
          <p className="mx-auto mt-5 max-w-[720px] text-[16px] leading-[1.8] text-white/85">
            First regular cleaning from $150 — with the oven-inside cleaning as our gift.
            Recurring cleaning from $100/week.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => openQuote()}
              className="inline-flex h-[52px] items-center justify-center rounded-full bg-site-blue px-9 text-[13px] font-semibold uppercase tracking-[0.1em] text-white transition-colors hover:bg-site-blue-strong"
            >
              Get My Free Quote
            </button>
            <a
              href={`tel:${PHONE.replace(/\D/g, '')}`}
              className="inline-flex h-[52px] items-center justify-center gap-2 rounded-full border border-white/60 px-8 text-[13px] font-semibold uppercase tracking-[0.1em] text-white"
            >
              <Phone size={15} /> {PHONE}
            </a>
          </div>
        </SiteContainer>
      </section>

      <section className="bg-white py-[70px] lg:py-[90px]">
        <SiteContainer className="grid gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 className="text-[24px] font-bold text-site-navy">Maid service in {c.name} you can trust</h2>
            <p className="mt-5 text-[15px] leading-[1.9] text-ink-muted">{c.intro}</p>
            <p className="mt-4 text-[15px] leading-[1.9] text-ink-muted">{c.detail}</p>
            <p className="mt-4 text-[15px] leading-[1.9] text-ink-muted">
              No judgment, just a clean home. Your final price is confirmed by photos or a quick
              visit — everything is arranged by message, at your pace.
            </p>
            <ul className="mt-7 space-y-3">
              {SERVICES.map((s) => (
                <li key={s} className="flex items-start gap-3 text-[15px] text-ink">
                  <Check size={18} className="mt-0.5 shrink-0 text-site-blue" /> {s}
                </li>
              ))}
            </ul>
          </div>
          <div className="bg-site-mist px-7 py-9 lg:px-10">
            <h2 className="text-[20px] font-bold text-site-navy">First regular cleaning prices</h2>
            <ul className="mt-6 divide-y divide-site-navy/10">
              {PRICES.map(([label, price]) => (
                <li key={label} className="flex items-center justify-between py-3.5 text-[15px]">
                  <span className="text-ink">{label}</span>
                  <span className="font-bold text-site-navy">from {price}</span>
                </li>
              ))}
            </ul>
            <p className="mt-5 text-[14px] leading-[1.8] text-ink-muted">
              Recurring cleaning from $100/week. The first regular cleaning is not a deep clean —
              deep cleaning is available separately. On your first regular cleaning, we gift you
              the oven-inside cleaning.
            </p>
            <button
              type="button"
              onClick={() => openQuote()}
              className="mt-7 inline-flex h-[50px] w-full items-center justify-center rounded-full bg-site-blue px-8 text-[13px] font-semibold uppercase tracking-[0.1em] text-white transition-colors hover:bg-site-blue-strong"
            >
              Get My Free Quote
            </button>
            <p className="mt-5 text-center text-[13.5px] text-ink-muted">
              Questions? See our <Link to="/faq" className="font-semibold text-site-blue underline">FAQ</Link> or
              call <a href={`tel:${PHONE.replace(/\D/g, '')}`} className="font-semibold text-site-blue">{PHONE}</a>.
            </p>
          </div>
        </SiteContainer>
      </section>
    </div>
  );
}
