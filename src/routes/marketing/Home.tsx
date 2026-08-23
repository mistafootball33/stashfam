import { Link } from 'react-router-dom';
import { Check, Compass, Sprout, Users } from 'lucide-react';
import { Card, GoalMeter, Tabs } from '../../components';
import { STROKE } from '../../components/icons';
import { cx } from '../../lib/cx';
import { monthName } from '../../lib/dates';
import { useState } from 'react';

const NAV_LINKS = [
  { label: 'How it works', href: '#how-it-works' },
  { label: 'For kids', href: '#for-kids' },
  { label: 'Pricing', href: '#pricing' },
];

const FEATURES = [
  {
    id: 'how-it-works',
    icon: Compass,
    title: 'Your move, every month',
    body: 'The automation engine watches the whole picture and hands you one concrete next step. Not a dashboard to decode — a move to make.',
  },
  {
    id: 'one-picture',
    icon: Users,
    title: 'One family, one picture',
    body: 'Shared accounts with parent-level clarity. Everyone rows in the same direction, from allowance to emergency fund.',
  },
  {
    id: 'for-kids',
    icon: Sprout,
    title: 'Kids get their own view',
    body: 'Age-appropriate stashes, goals, and lessons. Their first real money habits, built inside the family — not on their own.',
  },
];

interface Tier {
  name: string;
  monthly: number;
  yearly: number;
  popular?: boolean;
  blurb: string;
  feats: string[];
  cta: string;
}

const TIERS: Tier[] = [
  {
    name: 'Sprout',
    monthly: 5,
    yearly: 4,
    blurb: 'Get the fam started',
    feats: ['Shared family view', '2 family goals', '1 kid stash', 'Monthly move'],
    cta: 'Start with Sprout',
  },
  {
    name: 'Grove',
    monthly: 12,
    yearly: 9,
    popular: true,
    blurb: 'The full family system',
    feats: [
      'Everything in Sprout',
      'Unlimited goals',
      'Kid views for everyone',
      'Auto-moves & spare change',
      'Money lessons',
    ],
    cta: 'Grow with Grove',
  },
  {
    name: 'Orchard',
    monthly: 24,
    yearly: 19,
    blurb: 'For bigger plans',
    feats: [
      'Everything in Grove',
      'Investing guidance',
      'Multi-household (co-parents, grandparents)',
      'Priority support',
    ],
    cta: 'Go Orchard',
  },
];

interface FooterLink {
  label: string;
  /** Absent = no page exists yet, so it renders as plain text rather than a dead link. */
  href?: string;
}

const FOOTER_COLS: Array<[string, FooterLink[]]> = [
  [
    'Product',
    [
      { label: 'How it works', href: '#how-it-works' },
      { label: 'Pricing', href: '#pricing' },
      { label: 'For kids', href: '#for-kids' },
      { label: 'Security' },
    ],
  ],
  ['Company', [{ label: 'About' }, { label: 'Careers' }, { label: 'Press' }]],
  ['Help', [{ label: 'Support' }, { label: 'Community' }, { label: 'Contact' }]],
];

export function Home() {
  return (
    <div>
      <SiteNav />
      <Hero />
      <Features />
      <Pricing />
      <SiteFooter />
    </div>
  );
}

function SiteNav() {
  return (
    <header className="site-nav">
      <Link to="/" className="site-nav__wordmark">
        stashfam
      </Link>
      <nav className="site-nav__links" aria-label="Marketing">
        {NAV_LINKS.map((l) => (
          <a key={l.href} href={l.href}>
            {l.label}
          </a>
        ))}
      </nav>
      <Link to="/login" className="site-nav__login">
        Log in
      </Link>
      <Link to="/signup" className="btn btn--primary btn--md">
        Start your fam
      </Link>
    </header>
  );
}

function Hero() {
  return (
    <section className="hero">
      <div className="hero__inner">
        <div>
          <div className="eyebrow eyebrow--on-brand">Family money, together</div>
          <h1 className="hero__headline">Money's better as a team sport.</h1>
          <p className="hero__blurb">
            One shared picture of your family's money, one smart move a month, and kids who grow up knowing
            what to do with a dollar.
          </p>
          <div className="hero__actions">
            <Link to="/signup" className="btn btn--accent btn--lg">
              Start your fam
            </Link>
            <a href="#how-it-works" className="btn btn--ghost btn--lg btn--on-brand">
              See how it works
            </a>
          </div>
        </div>

        <Card style={{ boxShadow: 'var(--shadow-overlay)' }}>
          <div className="eyebrow">Your move · {monthName()}</div>
          <div className="hero__card-headline">Shift $120 to the vacation fund</div>
          <div className="hero__card-meters">
            <GoalMeter label="Summer vacation" current={1240} target={2000} />
            <GoalMeter label="New bike" owner="Maya" tone="kid" current={90} target={150} />
          </div>
        </Card>
      </div>
    </section>
  );
}

function Features() {
  return (
    <section className="features">
      <h2 className="section-heading">Built for the whole fam</h2>
      <div className="features__grid">
        {FEATURES.map(({ id, icon: Glyph, title, body }) => (
          <div key={id} id={id} className="feature-card">
            <span className="icon-circle">
              <Glyph size={22} strokeWidth={STROKE} aria-hidden="true" />
            </span>
            <div className="feature-card__title">{title}</div>
            <p className="feature-card__body">{body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function Pricing() {
  const [period, setPeriod] = useState<'Monthly' | 'Yearly'>('Monthly');
  const yearly = period === 'Yearly';

  return (
    <section className="pricing" id="pricing">
      <div className="pricing__inner">
        <h2 className="section-heading">Pick your plan</h2>
        <p className="section-sub">Three tiers. Every one comes with your move of the month.</p>

        <div className="pricing__toggle">
          <Tabs
            tabs={['Monthly', 'Yearly']}
            active={period}
            onChange={(t) => setPeriod(t as 'Monthly' | 'Yearly')}
            label="Billing period"
          />
        </div>

        <div className="pricing__grid">
          {TIERS.map((t) => (
            <div key={t.name} className={cx('tier', t.popular && 'tier--popular')}>
              <div className="tier__head">
                <span className="tier__name">{t.name}</span>
                {t.popular && <span className="tier__flag">Most popular</span>}
              </div>
              <div className="tier__blurb">{t.blurb}</div>
              <div className="tier__price">
                <span className="tier__amount money">${yearly ? t.yearly : t.monthly}</span>
                <span className="tier__period">/ month{yearly ? ', billed yearly' : ''}</span>
              </div>
              <ul className="tier__feats">
                {t.feats.map((f) => (
                  <li key={f} className="tier__feat">
                    <span className="tier__check">
                      <Check size={16} strokeWidth={2.25} aria-hidden="true" />
                    </span>
                    {f}
                  </li>
                ))}
              </ul>
              <div className="tier__cta">
                <Link
                  to="/signup"
                  className={cx(
                    'btn',
                    'btn--md',
                    'btn--block',
                    t.popular ? 'btn--accent' : 'btn--secondary',
                  )}
                >
                  {t.cta}
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div>
          <div className="site-footer__wordmark">stashfam</div>
          <p className="site-footer__blurb">
            Building wealth isn't something you do alone. It's something you do as a fam.
          </p>
        </div>
        {FOOTER_COLS.map(([head, links]) => (
          <div key={head}>
            <div className="site-footer__col-head">{head}</div>
            <div className="site-footer__links">
              {links.map((l) =>
                l.href ? (
                  <a key={l.label} href={l.href}>
                    {l.label}
                  </a>
                ) : (
                  <span key={l.label}>{l.label}</span>
                ),
              )}
            </div>
          </div>
        ))}
      </div>
    </footer>
  );
}
