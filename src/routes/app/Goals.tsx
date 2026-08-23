import { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { Badge, Button, Card, Dialog, GoalMeter, IconButton, Input, Select } from '../../components';
import { STROKE } from '../../components/icons';
import { cx } from '../../lib/cx';
import { formatMoneyShort, parseMoney } from '../../lib/money';
import { goalOutlook, remaining } from '../../lib/selectors';
import { useStashfam } from '../../state/StashfamProvider';
import { useToast } from '../../state/ToastProvider';
import type { Goal } from '../../state/types';

const FAM = 'The fam';

interface GoalForm {
  name: string;
  amount: string;
  who: string;
  /** Optional yyyy-mm-dd — drives the computed ETA. */
  by: string;
}

const EMPTY_FORM: GoalForm = { name: '', amount: '', who: FAM, by: '' };

export function Goals() {
  const { goals, members, transactions, addGoal, updateGoal, deleteGoal, contribute } = useStashfam();
  const { notify } = useToast();

  const [newOpen, setNewOpen] = useState(false);
  const [form, setForm] = useState<GoalForm>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | undefined>();

  const [editing, setEditing] = useState<Goal | null>(null);
  const [deleting, setDeleting] = useState<Goal | null>(null);

  const [fundGoal, setFundGoal] = useState<Goal | null>(null);
  const [fundAmount, setFundAmount] = useState('');
  const [fundError, setFundError] = useState<string | undefined>();

  const kids = members.filter((m) => m.role === 'kid');
  const owners = [FAM, ...kids.map((k) => k.name)];

  const patchForm = (patch: Partial<GoalForm>) => {
    setForm((f) => ({ ...f, ...patch }));
    setFormError(undefined);
  };

  const closeNew = () => {
    setNewOpen(false);
    setForm(EMPTY_FORM);
    setFormError(undefined);
  };

  const closeEdit = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormError(undefined);
  };

  const openNew = () => {
    setForm(EMPTY_FORM);
    setFormError(undefined);
    setNewOpen(true);
  };

  const openEdit = (goal: Goal) => {
    setForm({
      name: goal.label,
      amount: String(goal.target),
      who: goal.owner ?? FAM,
      by: goal.targetDate ?? '',
    });
    setFormError(undefined);
    setEditing(goal);
  };

  const submitNew = () => {
    const target = parseMoney(form.amount);
    if (!form.name.trim()) return setFormError('Give the goal a name.');
    if (target === null || target <= 0) return setFormError('Enter an amount above $0.00.');

    const created = addGoal({
      label: form.name,
      target,
      owner: form.who === FAM ? undefined : form.who,
      targetDate: form.by || undefined,
    });
    closeNew();
    if (created) {
      notify({
        tone: 'goal',
        title: 'Goal created',
        body: `${created.label} — ${formatMoneyShort(created.target)} to go.`,
      });
    }
  };

  const submitEdit = () => {
    if (!editing) return;
    const target = parseMoney(form.amount);
    if (!form.name.trim()) return setFormError('Give the goal a name.');
    if (target === null || target <= 0) return setFormError('Enter an amount above $0.00.');

    const result = updateGoal(editing.id, {
      label: form.name,
      target,
      owner: form.who === FAM ? undefined : form.who,
      targetDate: form.by || undefined,
    });
    if (!result.ok) return setFormError(result.error);

    notify({ tone: 'positive', title: 'Goal updated', body: `${form.name.trim()} is up to date.` });
    closeEdit();
  };

  const confirmDelete = () => {
    if (!deleting) return;
    const held = deleting.current;
    const result = deleteGoal(deleting.id);
    if (!result.ok) {
      notify({ tone: 'danger', title: "Couldn't delete", body: result.error });
      setDeleting(null);
      return;
    }
    notify({
      tone: 'info',
      title: 'Goal closed',
      body:
        held > 0
          ? `${formatMoneyShort(held)} went back to everyday checking.`
          : `${deleting.label} is off the list.`,
    });
    setDeleting(null);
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

  const goalFields = (
    <div className="form-grid">
      <Input
        label="Goal name"
        placeholder="Summer vacation"
        value={form.name}
        onChange={(e) => patchForm({ name: e.target.value })}
      />
      <Input
        label="Goal amount"
        prefix="$"
        mono
        inputMode="decimal"
        placeholder="500"
        value={form.amount}
        onChange={(e) => patchForm({ amount: e.target.value })}
        error={formError}
      />
      <Select
        label="Who's this goal for?"
        options={owners}
        value={form.who}
        onChange={(e) => patchForm({ who: e.target.value })}
      />
      <Input
        label="Want it by (optional)"
        type="date"
        value={form.by}
        onChange={(e) => patchForm({ by: e.target.value })}
        hint="Give it a date and we'll tell you whether you're on pace."
      />
    </div>
  );

  return (
    <div>
      <div className="page-head">
        <div className="page-head__text">
          <h1 className="page-title">Goals</h1>
          <p className="page-subtitle">Every goal is a team effort. Kids see theirs too.</p>
        </div>
        <Button icon={<Plus size={18} strokeWidth={STROKE} aria-hidden="true" />} onClick={openNew}>
          New goal
        </Button>
      </div>

      {goals.length ? (
        <div className="goals-grid">
          {goals.map((g) => {
            const left = remaining(g);
            const outlook = goalOutlook(g, transactions);
            return (
              <Card key={g.id}>
                <div className="goal-card__head">
                  <Badge tone={g.tone === 'kid' ? 'kid' : 'goal'}>{g.owner ?? 'Family'}</Badge>
                  <span className={cx('goal-card__eta', !outlook.onTrack && 'goal-card__eta--behind')}>
                    {outlook.eta}
                  </span>
                </div>
                <GoalMeter
                  label={g.label}
                  owner={g.owner}
                  current={g.current}
                  target={g.target}
                  tone={g.tone}
                />
                {outlook.pace > 0 && (
                  <div className="goal-card__pace money">
                    {formatMoneyShort(outlook.pace)} a month going in
                  </div>
                )}
                <div className="goal-card__actions">
                  <Button variant="secondary" size="sm" onClick={() => openFund(g)} disabled={left === 0}>
                    {left === 0 ? 'Funded' : 'Add money'}
                  </Button>
                  <IconButton
                    label={`Edit ${g.label}`}
                    variant="ghost"
                    size={32}
                    onClick={() => openEdit(g)}
                  >
                    <Pencil size={16} strokeWidth={STROKE} aria-hidden="true" />
                  </IconButton>
                  <IconButton
                    label={`Delete ${g.label}`}
                    variant="ghost"
                    size={32}
                    onClick={() => setDeleting(g)}
                  >
                    <Trash2 size={16} strokeWidth={STROKE} aria-hidden="true" />
                  </IconButton>
                  <span className="goal-card__spacer" />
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
              <Button onClick={openNew}>Create your first goal</Button>
            </div>
          </div>
        </Card>
      )}

      <Dialog
        open={newOpen}
        title="New goal"
        onClose={closeNew}
        actions={
          <>
            <Button variant="secondary" onClick={closeNew}>
              Cancel
            </Button>
            <Button onClick={submitNew}>Create goal</Button>
          </>
        }
      >
        {goalFields}
      </Dialog>

      <Dialog
        open={editing !== null}
        title="Edit goal"
        onClose={closeEdit}
        actions={
          <>
            <Button variant="secondary" onClick={closeEdit}>
              Cancel
            </Button>
            <Button onClick={submitEdit}>Save changes</Button>
          </>
        }
      >
        {editing && (
          <>
            <p style={{ marginBottom: 14 }}>
              This goal holds {formatMoneyShort(editing.current)} so far. A new target has to be at least
              that much.
            </p>
            {goalFields}
          </>
        )}
      </Dialog>

      <Dialog
        open={deleting !== null}
        title={deleting ? `Delete ${deleting.label}?` : 'Delete goal'}
        onClose={() => setDeleting(null)}
        actions={
          <>
            <Button variant="secondary" onClick={() => setDeleting(null)}>
              Keep it
            </Button>
            <Button variant="danger" onClick={confirmDelete}>
              Delete goal
            </Button>
          </>
        }
      >
        {deleting &&
          (deleting.current > 0
            ? `The ${formatMoneyShort(deleting.current)} in this goal goes back to everyday checking. Nothing is lost — but the goal and its progress are gone for good.`
            : 'This goal is empty, so nothing moves. It just comes off the list for good.')}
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
