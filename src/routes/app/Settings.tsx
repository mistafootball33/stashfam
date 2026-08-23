import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Card, Dialog, Input, Radio, Switch, Tooltip } from '../../components';
import { Download, Lock, Upload } from 'lucide-react';
import { STROKE } from '../../components/icons';
import { formatMoneyShort, parseMoney } from '../../lib/money';
import { useStashfam } from '../../state/StashfamProvider';
import { useToast } from '../../state/ToastProvider';
import type { Plan } from '../../state/types';

const PLANS: Plan[] = ['Sprout', 'Grove', 'Orchard'];

export function Settings() {
  const { family, user, updateFamily, resetDemo, exportBackup, importBackup } = useStashfam();
  const { notify } = useToast();
  const navigate = useNavigate();

  const [familyName, setFamilyName] = useState(family?.name ?? '');
  const [budget, setBudget] = useState(family ? String(family.monthlyBudget) : '');
  const [budgetError, setBudgetError] = useState<string | undefined>();
  const [resetOpen, setResetOpen] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  if (!family || !user) return null;

  const saveBasics = () => {
    const parsed = parseMoney(budget);
    if (parsed === null || parsed < 0) {
      setBudgetError('Enter a monthly budget, or 0 to turn it off.');
      return;
    }
    updateFamily({ name: familyName.trim() || family.name, monthlyBudget: parsed });
    setBudgetError(undefined);
    notify({ tone: 'positive', title: 'Settings saved', body: 'Your family details are up to date.' });
  };

  const downloadBackup = () => {
    const blob = new Blob([exportBackup()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `stashfam-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    notify({
      tone: 'positive',
      title: 'Backup saved',
      body: 'Keep the file somewhere safe — it restores everything.',
    });
  };

  const restoreBackup = async (file: File) => {
    const text = await file.text();
    const result = importBackup(text);
    if (!result.ok) {
      notify({ tone: 'danger', title: "Couldn't restore that", body: result.error });
      return;
    }
    notify({ tone: 'positive', title: 'Restored', body: 'Your family is back exactly as it was.' });
  };

  const confirmReset = () => {
    setResetOpen(false);
    resetDemo();
    navigate('/login');
  };

  return (
    <div>
      <div className="page-head">
        <div className="page-head__text">
          <h1 className="page-title">Settings</h1>
          <p className="page-subtitle">Your family, your budget, and what the kids can see.</p>
        </div>
      </div>

      <div className="settings-grid">
        <Card padding={24}>
          <h2 className="section-title">Family</h2>
          <div className="form-grid" style={{ marginTop: 16 }}>
            <Input
              label="Family name"
              value={familyName}
              onChange={(e) => setFamilyName(e.target.value)}
              hint="Shows up in your greeting and on reports."
            />
            <Input
              label="Monthly spending budget"
              prefix="$"
              mono
              inputMode="decimal"
              value={budget}
              onChange={(e) => {
                setBudget(e.target.value);
                setBudgetError(undefined);
              }}
              error={budgetError}
              hint={budgetError ? undefined : `Currently ${formatMoneyShort(family.monthlyBudget)} a month.`}
            />
            <div>
              <Button onClick={saveBasics}>Save changes</Button>
            </div>
          </div>
        </Card>

        <Card padding={24}>
          <h2 className="section-title">Automation</h2>
          <div style={{ marginTop: 12 }}>
            <div className="setting-row">
              <div>
                <div className="setting-row__label">Auto-move spare change</div>
                <div className="setting-row__hint">Round up purchases and send the difference to your top goal.</div>
              </div>
              <Switch
                checked={family.autoMove}
                onChange={(on) => {
                  updateFamily({ autoMove: on });
                  notify({
                    tone: on ? 'positive' : 'info',
                    title: on ? 'Auto-moves on' : 'Auto-moves off',
                    body: on
                      ? 'Spare change now lands in your top goal.'
                      : 'Spare change stays in checking.',
                  });
                }}
              />
            </div>
            <div className="setting-row">
              <div>
                <div className="setting-row__label">Kids can see family totals</div>
                <div className="setting-row__hint">Off by default — kids see only their own stash and goal.</div>
              </div>
              <Tooltip label="Only parents can change this">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                  <Lock size={16} strokeWidth={STROKE} aria-hidden="true" color="var(--ink-300)" />
                  <Switch checked={false} disabled />
                </span>
              </Tooltip>
            </div>
          </div>
        </Card>

        <Card padding={24}>
          <h2 className="section-title">Plan</h2>
          <p className="page-subtitle">You're on {family.plan}. Change it any time — nothing is locked in.</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 16 }}>
            {PLANS.map((plan) => (
              <Radio
                key={plan}
                name="plan"
                value={plan}
                label={plan}
                checked={family.plan === plan}
                onChange={() => {
                  updateFamily({ plan });
                  notify({ tone: 'positive', title: 'Plan updated', body: `You're on ${plan}.` });
                }}
              />
            ))}
          </div>
        </Card>

        <Card padding={24}>
          <h2 className="section-title">Backup</h2>
          <p className="page-subtitle">
            Everything lives in this browser. Clear its data and it's gone — so take a copy you can put
            somewhere safe.
          </p>
          <div style={{ display: 'flex', gap: 10, marginTop: 16, flexWrap: 'wrap' }}>
            <Button
              variant="secondary"
              icon={<Download size={18} strokeWidth={STROKE} aria-hidden="true" />}
              onClick={downloadBackup}
            >
              Download a backup
            </Button>
            <Button
              variant="secondary"
              icon={<Upload size={18} strokeWidth={STROKE} aria-hidden="true" />}
              onClick={() => fileInput.current?.click()}
            >
              Restore from a file
            </Button>
            <input
              ref={fileInput}
              type="file"
              accept="application/json,.json"
              className="visually-hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void restoreBackup(file);
                e.target.value = '';
              }}
            />
          </div>
        </Card>

        <Card padding={24}>
          <h2 className="section-title">Demo data</h2>
          <p className="page-subtitle">
            This build keeps everything in your browser. Resetting restores the Rivera family and signs you out.
          </p>
          <div style={{ marginTop: 16 }}>
            <Button variant="danger" onClick={() => setResetOpen(true)}>
              Reset demo data
            </Button>
          </div>
        </Card>
      </div>

      <Dialog
        open={resetOpen}
        title="Reset the demo?"
        onClose={() => setResetOpen(false)}
        actions={
          <>
            <Button variant="secondary" onClick={() => setResetOpen(false)}>
              Not now
            </Button>
            <Button variant="danger" onClick={confirmReset}>
              Reset everything
            </Button>
          </>
        }
      >
        Every goal, transaction, and account you've added here goes away, and the Rivera family comes back.
      </Dialog>
    </div>
  );
}
