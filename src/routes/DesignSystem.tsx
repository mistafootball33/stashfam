import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Settings as SettingsIcon } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  Checkbox,
  Dialog,
  GoalMeter,
  IconButton,
  Input,
  MoveCard,
  Radio,
  Select,
  Switch,
  Tabs,
  Tag,
  Toast,
  Tooltip,
} from '../components';
import { STROKE } from '../components/icons';

const SWATCHES: Array<[string, string]> = [
  ['Green 800 — brand surface', '--green-800'],
  ['Green 700 — brand text', '--green-700'],
  ['Green 600 — border/brand fill', '--green-600'],
  ['Lime 500 — accent', '--lime-500'],
  ['Amber 500 — goals', '--amber-500'],
  ['Coral 500 — kids', '--coral-500'],
  ['Sky 500 — info', '--sky-500'],
  ['Red 500 — danger', '--red-500'],
  ['Paper — page', '--paper'],
  ['Paper 2 — sunken', '--paper-2'],
  ['Ink 900 — body text', '--ink-900'],
  ['Ink 075 — hairline border', '--ink-075'],
];

const TYPE_SPECIMENS: Array<[string, string, string]> = [
  ['Money’s better as a team sport.', 'var(--font-display) 700 36px', '36px / display / -0.02em'],
  ['Family goals', 'var(--font-body) 600 17px', '17px / body / 600'],
  ['Here’s where the fam stands in August.', 'var(--font-body) 400 15px', '15px / body / 400'],
  ['$12,480.50', 'var(--font-mono) 600 28px', '28px / mono / all money figures'],
];

/**
 * Specimen page for checking the rebuilt primitives against
 * design_reference/components/**.card.html. Not linked from the product.
 */
export function DesignSystem() {
  const [tab, setTab] = useState('Family');
  const [selected, setSelected] = useState(true);
  const [checked, setChecked] = useState(true);
  const [freq, setFreq] = useState<'m' | 'w'>('m');
  const [switched, setSwitched] = useState(true);
  const [accepted, setAccepted] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  return (
    <div className="ds-page">
      <div className="ds-inner">
        <header className="ds-header">
          <div style={{ flex: 1 }}>
            <div className="eyebrow">Design system</div>
            <h1 className="page-title" style={{ marginTop: 8 }}>
              Stashfam primitives
            </h1>
            <p className="page-subtitle">
              Every component rebuilt from <code>design_reference/</code>. Compare against the spec cards in{' '}
              <code>components/**.card.html</code>.
            </p>
          </div>
          <Link to="/" className="btn btn--secondary btn--md">
            Back to the site
          </Link>
        </header>

        {/* ---- Core ------------------------------------------------------ */}
        <section className="ds-section">
          <h2 className="ds-section__title">Core</h2>
          <p className="ds-section__note">Button, IconButton, Badge, Tag, Card, Tabs</p>
          <div className="ds-specimen">
            <div className="ds-row">
              <Button>Make this move</Button>
              <Button variant="accent">Add a goal</Button>
              <Button variant="secondary">Not now</Button>
              <Button variant="ghost">Learn more</Button>
              <Button variant="danger" size="sm">
                Remove
              </Button>
              <Button disabled>Disabled</Button>
              <IconButton label="Settings">
                <SettingsIcon size={18} strokeWidth={STROKE} aria-hidden="true" />
              </IconButton>
            </div>

            <div className="ds-row">
              <Button size="sm">Small</Button>
              <Button size="md">Medium</Button>
              <Button size="lg">Large</Button>
            </div>

            <div className="ds-row">
              <Badge tone="positive">On track</Badge>
              <Badge tone="goal">Goal</Badge>
              <Badge tone="kid">Maya</Badge>
              <Badge tone="info">New</Badge>
              <Badge tone="danger">Overspent</Badge>
              <Badge tone="brand">Grove plan</Badge>
              <Tag selected={selected} onClick={() => setSelected(!selected)}>
                Groceries
              </Tag>
              <Tag>Eating out</Tag>
              <Tag onRemove={() => undefined}>Leo</Tag>
              <Tabs tabs={['Family', 'Just me']} active={tab} onChange={setTab} label="Specimen tabs" />
            </div>

            <div className="ds-row" style={{ display: 'block' }}>
              <div className="ds-grid-2">
                <Card>
                  <div style={{ font: '600 15px var(--font-body)' }}>Family stash</div>
                  <div className="stat__value">$12,480.50</div>
                </Card>
                <Card tone="brand">
                  <div className="move-card__eyebrow">Brand card</div>
                  <div className="stat__value">+$340.00</div>
                </Card>
              </div>
            </div>
          </div>
        </section>

        {/* ---- Forms ----------------------------------------------------- */}
        <section className="ds-section">
          <h2 className="ds-section__title">Forms</h2>
          <p className="ds-section__note">Input, Select, Checkbox, Radio, Switch</p>
          <div className="ds-specimen">
            <div className="ds-forms-grid">
              <Input label="Goal amount" prefix="$" mono placeholder="500" hint="You can change this anytime" />
              <Input label="Goal name" placeholder="Summer vacation" error="Give this goal a name" />
              <Select label="Who's this goal for?" options={['The fam', 'Maya', 'Leo']} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, paddingTop: 24 }}>
                <Checkbox label="Include the kids" checked={checked} onChange={setChecked} />
                <div style={{ display: 'flex', gap: 18 }}>
                  <Radio
                    name="ds-freq"
                    label="Every month"
                    checked={freq === 'm'}
                    onChange={() => setFreq('m')}
                  />
                  <Radio
                    name="ds-freq"
                    label="Every week"
                    checked={freq === 'w'}
                    onChange={() => setFreq('w')}
                  />
                </div>
                <Switch label="Auto-move spare change" checked={switched} onChange={setSwitched} />
                <Checkbox label="Disabled" checked={false} disabled />
              </div>
            </div>
          </div>
        </section>

        {/* ---- Feedback -------------------------------------------------- */}
        <section className="ds-section">
          <h2 className="ds-section__title">Feedback</h2>
          <p className="ds-section__note">MoveCard, GoalMeter, Toast, Tooltip, Dialog</p>
          <div className="ds-specimen">
            <div className="ds-stack">
              <MoveCard
                month="August"
                headline="Shift $120 to the vacation fund"
                detail="You're ahead on groceries — this keeps the trip on schedule."
                amount="$120"
                accepted={accepted}
                onAccept={() => setAccepted(true)}
                onDismiss={() => undefined}
              />

              <Card>
                <div className="ds-stack">
                  <GoalMeter label="Summer vacation" current={1240} target={2000} />
                  <GoalMeter label="New bike" owner="Maya" tone="kid" current={90} target={150} />
                  <GoalMeter label="Emergency fund" tone="brand" current={4800} target={6000} />
                </div>
              </Card>

              <div className="ds-row">
                <Toast tone="positive" title="Move made" onClose={() => undefined}>
                  $120.00 moved to the vacation fund.
                </Toast>
                <Tooltip label="Only parents can see this">
                  <span className="ds-hover-hint">Hover me</span>
                </Tooltip>
                <Button variant="secondary" onClick={() => setDialogOpen(true)}>
                  Open dialog
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* ---- Foundations ----------------------------------------------- */}
        <section className="ds-section">
          <h2 className="ds-section__title">Color</h2>
          <p className="ds-section__note">Use the tokens — never a raw hex.</p>
          <div className="ds-specimen">
            <div className="ds-swatches">
              {SWATCHES.map(([name, token]) => (
                <div className="ds-swatch" key={token}>
                  <div className="ds-swatch__chip" style={{ background: `var(${token})` }} />
                  <div className="ds-swatch__meta">
                    <div className="ds-swatch__name">{name}</div>
                    <div className="ds-swatch__token">{token}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="ds-section">
          <h2 className="ds-section__title">Type</h2>
          <p className="ds-section__note">
            Bricolage Grotesque for display, Instrument Sans for UI, Spline Sans Mono for every money figure.
          </p>
          <div className="ds-specimen">
            {TYPE_SPECIMENS.map(([sample, font, meta]) => (
              <div className="ds-type-row" key={meta}>
                <div style={{ font, letterSpacing: font.includes('display') ? '-0.02em' : undefined }}>
                  {sample}
                </div>
                <div className="ds-type-row__meta">{meta}</div>
              </div>
            ))}
          </div>
        </section>

        <Dialog
          open={dialogOpen}
          title="Move $120?"
          onClose={() => setDialogOpen(false)}
          actions={
            <>
              <Button variant="secondary" onClick={() => setDialogOpen(false)}>
                Not now
              </Button>
              <Button onClick={() => setDialogOpen(false)}>Make the move</Button>
            </>
          }
        >
          This moves $120.00 from checking to the vacation fund.
        </Dialog>
      </div>
    </div>
  );
}
