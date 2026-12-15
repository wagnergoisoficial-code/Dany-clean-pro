import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import SiteContainer from '../components/home/SiteContainer';
import { openQuote } from '../lib/quote';

const PHONE = '(218) 357-5938';

const FAQS = [
  {
    q: 'How much does house cleaning cost?',
    a: 'Your first regular cleaning starts at $150 for 1 bedroom, $170 for 2 bedrooms, $230 for 3 bedrooms, $290 for 4 bedrooms and $360 for 5 or more bedrooms. Recurring cleaning starts at $100/week. The final price depends on the size and condition of your home and is confirmed before we start.',
  },
  {
    q: 'Which towns do you serve?',
    a: 'We serve Cheshire, Avon, Farmington, Southington, Woodbridge, Woodbury, Middlebury, Newtown, Southbury, Prospect, Wolcott, Burlington and Harwinton, Connecticut, and nearby towns. Message us with your ZIP code and we will confirm.',
  },
  {
    q: 'Do you offer weekly, biweekly or monthly cleaning?',
    a: 'Yes. Most of our clients choose weekly or biweekly recurring cleaning, and monthly cleaning is also available. Recurring cleaning starts at $100/week for a 1-bedroom, 1-bathroom home.',
  },
  {
    q: 'Is the first regular cleaning a deep clean?',
    a: 'No. The first regular cleaning is a thorough standard cleaning of your home. A deep clean is a separate, more detailed service — inside cabinets, baseboards, vents and built-up grime — and is priced separately. If your home needs a deep clean first, we will tell you honestly.',
  },
  {
    q: 'How is my final price confirmed?',
    a: 'By photos or a quick visit — whichever is easier for you. Send us a few photos of the kitchen, bathrooms and living areas by message, or we can stop by briefly. Everything is arranged by message, with no pressure and no judgment about how your home looks today.',
  },
  {
    q: 'Is the oven-inside cleaning really a gift?',
    a: 'Yes. On your first regular cleaning, we gift you the oven-inside cleaning. It is our way of saying thank you for trusting Dany Clean Pro with your home.',
  },
];

export default function FaqPage() {
  useEffect(() => {
    document.title = 'House Cleaning FAQ | Dany Clean Pro';
    let el = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (!el) {
      el = document.createElement('meta');
      el.name = 'description';
      document.head.appendChild(el);
    }
    el.content =
      'Answers about Dany Clean Pro house cleaning in Cheshire, Avon, Farmington and Southington, CT: prices, towns served, recurring cleaning, first regular cleaning and the oven-inside gift.';
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.text = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: FAQS.map(({ q, a }) => ({
        '@type': 'Question',
        name: q,
        acceptedAnswer: { '@type': 'Answer', text: a },
      })),
    });
    document.head.appendChild(script);
    return () => {
      script.remove();
    };
  }, []);

  return (
    <div className="font-site">
      <section className="bg-site-deep pb-[60px] pt-[50px] lg:pt-[70px]">
        <SiteContainer className="text-center">
          <h1 className="text-[34px] font-bold leading-tight text-white lg:text-[44px]">
            Frequently Asked Questions
          </h1>
          <p className="mx-auto mt-4 max-w-[640px] text-[15.5px] leading-[1.8] text-white/85">
            Everything about our house cleaning in Connecticut — prices, towns, schedules and how
            your first regular cleaning works.
          </p>
        </SiteContainer>
      </section>
      <section className="bg-white py-[70px] lg:py-[90px]">
        <SiteContainer className="max-w-[860px]">
          <div className="divide-y divide-site-navy/10">
            {FAQS.map(({ q, a }) => (
              <div key={q} className="py-7">
                <h2 className="text-[18px] font-bold text-site-navy">{q}</h2>
                <p className="mt-3 text-[15px] leading-[1.9] text-ink-muted">{a}</p>
              </div>
            ))}
          </div>
          <div className="mt-10 bg-site-mist px-7 py-9 text-center">
            <p className="text-[15px] leading-[1.8] text-ink">
              Still have a question? Message us or call{' '}
              <a href={`tel:${PHONE.replace(/\D/g, '')}`} className="font-bold text-site-blue">{PHONE}</a>.
              We serve <Link to="/house-cleaning-cheshire-ct" className="font-semibold text-site-blue underline">Cheshire</Link>, <Link to="/house-cleaning-avon-ct" className="font-semibold text-site-blue underline">Avon</Link>, <Link to="/house-cleaning-farmington-ct" className="font-semibold text-site-blue underline">Farmington</Link>, <Link to="/house-cleaning-southington-ct" className="font-semibold text-site-blue underline">Southington</Link>, <Link to="/house-cleaning-woodbridge-ct" className="font-semibold text-site-blue underline">Woodbridge</Link>, <Link to="/house-cleaning-woodbury-ct" className="font-semibold text-site-blue underline">Woodbury</Link>, <Link to="/house-cleaning-middlebury-ct" className="font-semibold text-site-blue underline">Middlebury</Link>, <Link to="/house-cleaning-newtown-ct" className="font-semibold text-site-blue underline">Newtown</Link>, <Link to="/house-cleaning-southbury-ct" className="font-semibold text-site-blue underline">Southbury</Link>, <Link to="/house-cleaning-prospect-ct" className="font-semibold text-site-blue underline">Prospect</Link>, <Link to="/house-cleaning-wolcott-ct" className="font-semibold text-site-blue underline">Wolcott</Link>, <Link to="/house-cleaning-burlington-ct" className="font-semibold text-site-blue underline">Burlington</Link> and <Link to="/house-cleaning-harwinton-ct" className="font-semibold text-site-blue underline">Harwinton</Link> and <Link to="/house-cleaning-waterbury-ct" className="font-semibold text-site-blue underline">Waterbury</Link>.
            </p>
            <button
              type="button"
              onClick={() => openQuote()}
              className="mt-6 inline-flex h-[50px] items-center justify-center rounded-full bg-site-blue px-9 text-[13px] font-semibold uppercase tracking-[0.1em] text-white transition-colors hover:bg-site-blue-strong"
            >
              Get My Free Quote
            </button>
          </div>
        </SiteContainer>
      </section>
    </div>
  );
}
