import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Badge, Button, Card, Dialog, GoalMeter, Input, Select } from '../../components';
import { STROKE } from '../../components/icons';
import { formatMoneyShort, parseMoney } from '../../lib/money';
import { remaining } from '../../lib/selectors';
import { useStashfam } from '../../state/StashfamProvider';
import { useToast } from '../../state/ToastProvider';
import type { Goal } from '../../state/types';

const FAM = 'The fam';

export function Goals() {
  const { goals, members, addGoal, contribute } = useStashfam();
  const { notify } = useToast();

  const [newOpen, setNewOpen] = useState(false);
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [who, setWho] = useState(FAM);
  const [newError, setNewError] = useState<string | undefined>();

  const [fundGoal, setFundGoal] = useState<Goal | null>(null);
  const [fundAmount, setFundAmount] = useState('');
  const [fundError, setFundError] = useState<string | undefined>();

  const kids = members.filter((m) => m.role === 'kid');
  const owners = [FAM, ...kids.map((k) => k.name)];

  const resetNew = () => {
    setName('');
    setAmount('');
    setWho(FAM);
    setNewError(undefined);
  };

  const submitNew = () => {
    const target = parseMoney(amount);
    if (!name.trim()) return setNewError('Give the goal a name.');
    if (target === null || target <= 0) return setNewError('Enter an amount above $0.00.');

    const created = addGoal({ label: name, target, owner: who === FAM ? undefined : who });
    setNewOpen(false);
    resetNew();
    if (created) {
      notify({
        tone: 'goal',
        title: 'Goal created',
        body: `${created.label} — ${formatMoneyShort(created.target)} to go.`,
      });
    }
  };

  const openFund = (goal: Goal) => {
    setFundGoal(goal);
    setFundAmount('');
    setFundError(undefined);
  };

  const submitFund = () => {
    if (!fundGoal) return;
    const value = parseMoney(fundAmount);
    if (value === null || value <= 0) return setFundError('Enter an amount above $0.00.');

    const result = contribute(fundGoal.id, value);
    if (!result.ok) return setFundError(result.error);

    notify({
      tone: 'positive',
      title: 'Money moved',
      body: `${formatMoneyShort(value)} added to ${fundGoal.label}.`,
    });
    setFundGoal(null);
  };

  return (
    <div>
      <div className="page-head">
        <div className="page-head__text">
          <h1 className="page-title">Goals</h1>
          <p className="page-subtitle">Every goal is a team effort. Kids see theirs too.</p>
        </div>
        <Button icon={<Plus size={18} strokeWidth={STROKE} aria-hidden="true" />} onClick={() => setNewOpen(true)}>
          New goal
        </Button>
      </div>

      {goals.length ? (
        <div className="goals-grid">
          {goals.map((g) => {
            const left = remaining(g);
            return (
              <Card key={g.id}>
                <div className="goal-card__head">
                  <Badge tone={g.tone === 'kid' ? 'kid' : 'goal'}>{g.owner ?? 'Family'}</Badge>
                  <span className="goal-card__eta">{g.eta ?? ''}</span>
                </div>
                <GoalMeter
                  label={g.label}
                  owner={g.owner}
                  current={g.current}
                  target={g.target}
                  tone={g.tone}
                />
                <div className="goal-card__actions">
                  <Button variant="secondary" size="sm" onClick={() => openFund(g)} disabled={left === 0}>
                    {left === 0 ? 'Funded' : 'Add money'}
                  </Button>
                  <span className={left === 0 ? 'goal-card__eta' : 'goal-card__eta money'}>
                    {left === 0 ? 'Goal reached' : `${formatMoneyShort(left)} to go`}
                  </span>
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card style={{ marginTop: 24 }}>
          <div className="empty-state">
            <div className="empty-state__title">No goals yet</div>
            <p className="empty-state__body">
              Name the thing you're saving for and put a number on it. The fam sees the same bar fill up.
            </p>
            <div style={{ marginTop: 18 }}>
              <Button onClick={() => setNewOpen(true)}>Create your first goal</Button>
            </div>
          </div>
        </Card>
      )}

      <Dialog
        open={newOpen}
        title="New goal"
        onClose={() => {
          setNewOpen(false);
          resetNew();
        }}
        actions={
          <>
            <Button
              variant="secondary"
              onClick={() => {
                setNewOpen(false);
                resetNew();
              }}
            >
              Cancel
            </Button>
            <Button onClick={submitNew}>Create goal</Button>
          </>
        }
      >
        <div className="form-grid">
          <Input
            label="Goal name"
            placeholder="Summer vacation"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setNewError(undefined);
            }}
          />
          <Input
            label="Goal amount"
            prefix="$"
            mono
            inputMode="decimal"
            placeholder="500"
            value={amount}
            onChange={(e) => {
              setAmount(e.target.value);
              setNewError(undefined);
            }}
            error={newError}
          />
          <Select
            label="Who's this goal for?"
            options={owners}
            value={who}
            onChange={(e) => setWho(e.target.value)}
          />
        </div>
      </Dialog>

      <Dialog
        open={fundGoal !== null}
        title={fundGoal ? `Add to ${fundGoal.label}` : 'Add money'}
        onClose={() => setFundGoal(null)}
        actions={
          <>
            <Button variant="secondary" onClick={() => setFundGoal(null)}>
              Not now
            </Button>
            <Button onClick={submitFund}>Move the money</Button>
          </>
        }
      >
        {fundGoal && (
          <div className="form-grid">
            <p>
              {formatMoneyShort(fundGoal.current)} of {formatMoneyShort(fundGoal.target)} so far —{' '}
              {formatMoneyShort(remaining(fundGoal))} to go. This comes out of everyday checking.
            </p>
            <Input
              label="Amount"
              prefix="$"
              mono
              inputMode="decimal"
              placeholder="50"
              value={fundAmount}
              onChange={(e) => {
                setFundAmount(e.target.value);
                setFundError(undefined);
              }}
              error={fundError}
            />
          </div>
        )}
      </Dialog>
    </div>
  );
}
