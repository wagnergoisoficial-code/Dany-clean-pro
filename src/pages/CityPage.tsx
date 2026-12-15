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
  woodbridge: {
    name: 'Woodbridge',
    slug: 'house-cleaning-woodbridge-ct',
    intro:
      'Woodbridge is a quiet, wooded town where families value privacy and a home that feels calm. Dany Clean Pro offers house cleaning in Woodbridge, CT for busy households near the West Rock ridge, Bethany border and the roads toward New Haven who want reliable help without giving up their weekends.',
    detail:
      'From larger colonials off Route 63 and Newton Road to homes near Woodbridge Town Center, our trained team cares for hardwood floors, stone counters, bathrooms and kitchens with a consistent checklist every visit.',
  },
  woodbury: {
    name: 'Woodbury',
    slug: 'house-cleaning-woodbury-ct',
    intro:
      'In Woodbury, historic homes and antiques along Main Street deserve careful hands. Our maid service in Woodbury, CT helps families and professionals keep that charm without spending Saturdays dusting, scrubbing and catching up on floors.',
    detail:
      'We clean homes from the Hollow and Hotchkissville to neighborhoods off Route 6 and Route 317, paying attention to woodwork, delicate surfaces and the details that make an older Connecticut home feel loved.',
  },
  middlebury: {
    name: 'Middlebury',
    slug: 'house-cleaning-middlebury-ct',
    intro:
      'Middlebury families balance commutes, school and lake weekends, and cleaning often falls behind. Dany Clean Pro provides recurring house cleaning in Middlebury, CT so your home is ready for guests and relaxing when you get back.',
    detail:
      'From homes near Lake Quassapaug and the town center to streets off Route 64 and South Street, our team cleans kitchens, bathrooms, bedrooms and living areas with no judgment about where you are starting from.',
  },
  newtown: {
    name: 'Newtown',
    slug: 'house-cleaning-newtown-ct',
    intro:
      'Newtown is a town of family neighborhoods, school events and full calendars. Our house cleaning service in Newtown, CT gives parents their evenings and weekends back with weekly, biweekly or monthly visits they can count on.',
    detail:
      'We serve homes from Sandy Hook and Botsford to neighborhoods near Fairfield Hills and Route 25, following the same careful standard for kitchens, bathrooms, floors and dusting every time.',
  },
  southbury: {
    name: 'Southbury',
    slug: 'house-cleaning-southbury-ct',
    intro:
      'Southbury homeowners, from Heritage Village to family neighborhoods near the Pomperaug River, trust Dany Clean Pro for dependable house cleaning in Southbury, CT that fits real life and real schedules.',
    detail:
      'Whether you need recurring help, a deep cleaning before family visits, or move-in and move-out cleaning off Route 6 or Route 67, our trained team works carefully and communicates by message at your pace.',
  },
  prospect: {
    name: 'Prospect',
    slug: 'house-cleaning-prospect-ct',
    intro:
      'Prospect is a close-knit town where neighbors notice a well-kept home. Dany Clean Pro offers maid service in Prospect, CT for working families who would rather enjoy evenings at home than spend them cleaning bathrooms and kitchens.',
    detail:
      'From homes near Prospect Town Green and Route 69 to quiet streets toward Cheshire and Bethany, we clean with care for floors, counters and bathrooms, always with no judgment, just a clean home.',
  },
  wolcott: {
    name: 'Wolcott',
    slug: 'house-cleaning-wolcott-ct',
    intro:
      'In Wolcott, between work, kids and weekend plans, house cleaning is easy to postpone. Our recurring cleaning service in Wolcott, CT keeps your home consistently ready with weekly, biweekly or monthly visits.',
    detail:
      'We clean homes around Wolcott Town Center, Spindle Hill and neighborhoods off Route 69 and Nichols Road, detailing kitchens and bathrooms and finishing floors and dusting so the whole house feels reset.',
  },
  burlington: {
    name: 'Burlington',
    slug: 'house-cleaning-burlington-ct',
    intro:
      'Burlington families enjoy space, woods and quiet roads, but larger homes take real time to clean. Dany Clean Pro provides house cleaning in Burlington, CT that gives that time back to your family.',
    detail:
      'From homes near Burlington Town Center and Route 4 to neighborhoods toward Harwinton and Farmington, our team handles kitchens, bathrooms, bedrooms and living areas with a consistent, careful checklist.',
  },
  harwinton: {
    name: 'Harwinton',
    slug: 'house-cleaning-harwinton-ct',
    intro:
      'Harwinton is a rural, friendly town where homes have room to breathe and plenty to clean. Our maid service in Harwinton, CT helps busy households keep that country calm without losing their weekends to chores.',
    detail:
      'We serve homes off Route 4 and Route 118, near Harwinton Town Hall and toward Burlington and Litchfield, caring for wood floors, kitchens and bathrooms with the same standard every visit.',
  },
  waterbury: {
    name: 'Waterbury',
    slug: 'house-cleaning-waterbury-ct',
    intro:
      'Waterbury is home base for Dany Clean Pro, and we are proud to clean for our neighbors across the Brass City. Our house cleaning service in Waterbury, CT helps working families, seniors and busy households keep a calm, clean home without losing their days off.',
    detail:
      'From Bunker Hill and the East End to Town Plot, Waterville and neighborhoods near Waterbury Hospital and Saint Mary\'s, our trained team cleans kitchens, bathrooms, bedrooms and living areas with care, respect and no judgment.',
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
