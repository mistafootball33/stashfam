import { useMemo, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  Dialog,
  IconButton,
  Input,
  MonthPicker,
  Select,
  Switch,
} from '../../components';
import { ActivityGlyph, STROKE } from '../../components/icons';
import { cx } from '../../lib/cx';
import { dueLabel, monthKeyLabel, ordinal, shortDate } from '../../lib/dates';
import { formatMoney, formatMoneyShort, formatSigned, parseMoney } from '../../lib/money';
import {
  billStatuses,
  billsTotal,
  cashFlow,
  categoryLines,
  plannedTotal,
} from '../../lib/selectors';
import { useStashfam } from '../../state/StashfamProvider';
import { useToast } from '../../state/ToastProvider';
import type { Bill } from '../../state/types';

interface PlanRow {
  key: number;
  name: string;
  amount: string;
}

interface BillForm {
  name: string;
  amount: string;
  category: string;
  dueDay: string;
  autopay: boolean;
}

const EMPTY_BILL: BillForm = { name: '', amount: '', category: '', dueDay: '1', autopay: false };

export function Budget() {
  const {
    family,
    ledger,
    bills,
    monthKey,
    viewMonth,
    viewMonthName,
    setViewMonth,
    availableMonths,
    updateFamily,
    setCategoryPlan,
    addBill,
    updateBill,
    deleteBill,
    markBillPaid,
    markBillUnpaid,
  } = useStashfam();
  const { notify } = useToast();

  const [editingPlan, setEditingPlan] = useState(false);
  const [budgetDraft, setBudgetDraft] = useState('');
  const [planRows, setPlanRows] = useState<PlanRow[]>([]);
  const [planError, setPlanError] = useState<string | undefined>();

  const [billDialog, setBillDialog] = useState<'closed' | 'new' | Bill>('closed');
  const [billForm, setBillForm] = useState<BillForm>(EMPTY_BILL);
  const [billError, setBillError] = useState<string | undefined>();
  const [deletingBill, setDeletingBill] = useState<Bill | null>(null);

  const plan = family?.categoryPlan ?? {};
  const flow = useMemo(() => cashFlow(ledger, bills, viewMonth), [ledger, bills, viewMonth]);
  const lines = useMemo(() => categoryLines(plan, ledger, viewMonth), [plan, ledger, viewMonth]);
  const statuses = useMemo(() => billStatuses(bills, ledger, viewMonth), [bills, ledger, viewMonth]);
  /** Bills can only be settled in the month you're actually in. */
  const isCurrentMonth = viewMonth === monthKey;

  if (!family) return null;

  const budget = family.monthlyBudget;
  const spent = flow.bills + flow.everyday;
  const left = budget - spent;
  const overBudget = budget > 0 && spent > budget;
  const planned = plannedTotal(plan);
  const unallocated = budget - planned;

  const categoryOptions = [...new Set([...Object.keys(plan), ...lines.map((l) => l.name)])].sort();

  /* ---- Plan editing --------------------------------------------------- */

  const openPlanEditor = () => {
    setBudgetDraft(budget ? String(budget) : '');
    setPlanRows(
      Object.entries(plan).map(([name, amount], i) => ({ key: i, name, amount: String(amount) })),
    );
    setPlanError(undefined);
    setEditingPlan(true);
  };

  const patchRow = (key: number, patch: Partial<PlanRow>) => {
    setPlanRows((rows) => rows.map((r) => (r.key === key ? { ...r, ...patch } : r)));
    setPlanError(undefined);
  };

  const addRow = () =>
    setPlanRows((rows) => [...rows, { key: Math.max(0, ...rows.map((r) => r.key)) + 1, name: '', amount: '' }]);

  const removeRow = (key: number) => setPlanRows((rows) => rows.filter((r) => r.key !== key));

  const savePlan = () => {
    const total = parseMoney(budgetDraft);
    if (total === null || total < 0) return setPlanError('Enter a monthly budget, or 0 to turn it off.');

    const next: Record<string, number> = {};
    for (const row of planRows) {
      const name = row.name.trim();
      if (!name) continue;
      const amount = parseMoney(row.amount);
      if (amount === null || amount < 0) return setPlanError(`Check the amount for ${name}.`);
      if (next[name] !== undefined) return setPlanError(`${name} is listed twice.`);
      next[name] = amount;
    }

    updateFamily({ monthlyBudget: total });
    setCategoryPlan(next);
    setEditingPlan(false);
    notify({ tone: 'positive', title: 'Budget saved', body: 'Your category plan is up to date.' });
  };

  const draftPlanned = planRows.reduce((sum, r) => sum + (parseMoney(r.amount) ?? 0), 0);
  const draftBudget = parseMoney(budgetDraft) ?? 0;

  /* ---- Bills ---------------------------------------------------------- */

  const openNewBill = () => {
    setBillForm({ ...EMPTY_BILL, category: categoryOptions[0] ?? '' });
    setBillError(undefined);
    setBillDialog('new');
  };

  const openEditBill = (bill: Bill) => {
    setBillForm({
      name: bill.name,
      amount: String(bill.amount),
      category: bill.category,
      dueDay: String(bill.dueDay),
      autopay: bill.autopay,
    });
    setBillError(undefined);
    setBillDialog(bill);
  };

  const submitBill = () => {
    const amount = parseMoney(billForm.amount);
    const dueDay = Number(billForm.dueDay);
    if (!billForm.name.trim()) return setBillError('Give the bill a name.');
    if (amount === null || amount <= 0) return setBillError('Enter an amount above $0.00.');
    if (!Number.isFinite(dueDay) || dueDay < 1 || dueDay > 31) {
      return setBillError('Pick a due day between 1 and 31.');
    }

    const input = {
      name: billForm.name,
      amount,
      category: billForm.category.trim() || 'Bills',
      dueDay,
      autopay: billForm.autopay,
    };

    if (billDialog === 'new') {
      addBill(input);
      notify({
        tone: 'positive',
        title: 'Bill added',
        body: `${input.name} — ${formatMoney(input.amount)} on the ${ordinal(input.dueDay)}.`,
      });
    } else if (billDialog !== 'closed') {
      updateBill(billDialog.id, input);
      notify({ tone: 'positive', title: 'Bill updated', body: `${input.name} is up to date.` });
    }
    setBillDialog('closed');
  };

  const onMarkPaid = (bill: Bill) => {
    const result = markBillPaid(bill.id);
    if (!result.ok) {
      notify({ tone: 'danger', title: "Couldn't record it", body: result.error });
      return;
    }
    notify({
      tone: 'positive',
      title: 'Bill paid',
      body: `${formatMoney(bill.amount)} out for ${bill.name}.`,
    });
  };

  const confirmDeleteBill = () => {
    if (!deletingBill) return;
    deleteBill(deletingBill.id);
    notify({
      tone: 'info',
      title: 'Bill removed',
      body: `${deletingBill.name} is off your list. Charges already recorded stay put.`,
    });
    setDeletingBill(null);
  };

  return (
    <div>
      <div className="page-head">
        <div className="page-head__text">
          <h1 className="page-title">Budget</h1>
          <p className="page-subtitle">
            What's coming in, what's going out, and what's left in {monthKeyLabel(viewMonth)}.
          </p>
        </div>
        <MonthPicker months={availableMonths} value={viewMonth} onChange={setViewMonth} />
        <Button variant="secondary" onClick={openPlanEditor} disabled={editingPlan}>
          Edit budget
        </Button>
      </div>

      {/* ---- Money in / money out ---------------------------------------- */}
      <div className="stat-grid">
        <Card>
          <div className="stat__label">Money in</div>
          <div className="stat__value">{formatMoney(flow.in)}</div>
          <div className="stat__note">Income and deposits</div>
        </Card>
        <Card>
          <div className="stat__label">Money out</div>
          <div className="stat__value">{formatMoney(spent)}</div>
          <div className="stat__note">
            {formatMoneyShort(flow.bills)} bills · {formatMoneyShort(flow.everyday)} everyday
          </div>
        </Card>
        <Card>
          <div className="stat__label">Left over</div>
          <div
            className={cx('stat__value', flow.leftOver < 0 && 'budget-summary__value--over')}
          >
            {formatSigned(flow.leftOver)}
          </div>
          <div className="stat__note">
            {flow.moved > 0
              ? `After ${formatMoneyShort(flow.moved)} moved into goals`
              : 'Nothing moved into goals yet'}
          </div>
        </Card>
      </div>

      {/* ---- Budget tracker ---------------------------------------------- */}
      <Card style={{ marginTop: 16 }} padding={24}>
        <div className="card-head">
          <h2 className="section-title">Budget tracker</h2>
          {!editingPlan && (
            <Button variant="ghost" size="sm" onClick={openPlanEditor}>
              Edit plan
            </Button>
          )}
        </div>

        {editingPlan ? (
          <div className="plan-editor">
            <Input
              label="Monthly spending budget"
              prefix="$"
              mono
              inputMode="decimal"
              value={budgetDraft}
              onChange={(e) => {
                setBudgetDraft(e.target.value);
                setPlanError(undefined);
              }}
              hint="The ceiling for everything you spend in a month."
              style={{ maxWidth: 280 }}
            />

            <div style={{ marginTop: 20 }}>
              <div className="stat__label">What each category gets</div>
              {planRows.map((row, i) => (
                <div className="plan-editor__row" key={row.key}>
                  {/* Only the first row is labelled — the rest carry the names for screen readers. */}
                  <Input
                    label={i === 0 ? 'Category' : undefined}
                    aria-label={i === 0 ? undefined : 'Category'}
                    placeholder="Groceries"
                    value={row.name}
                    onChange={(e) => patchRow(row.key, { name: e.target.value })}
                  />
                  <Input
                    label={i === 0 ? 'Planned' : undefined}
                    aria-label={i === 0 ? undefined : `Planned for ${row.name || 'this category'}`}
                    prefix="$"
                    mono
                    inputMode="decimal"
                    placeholder="400"
                    value={row.amount}
                    onChange={(e) => patchRow(row.key, { amount: e.target.value })}
                  />
                  <IconButton
                    label={`Remove ${row.name || 'category'}`}
                    variant="ghost"
                    size={32}
                    onClick={() => removeRow(row.key)}
                    className="plan-editor__remove"
                  >
                    <Trash2 size={16} strokeWidth={STROKE} aria-hidden="true" />
                  </IconButton>
                </div>
              ))}

              <div style={{ marginTop: 12 }}>
                <Button
                  variant="secondary"
                  size="sm"
                  icon={<Plus size={16} strokeWidth={STROKE} aria-hidden="true" />}
                  onClick={addRow}
                >
                  Add a category
                </Button>
              </div>

              <div className="plan-editor__total">
                <span className="money">{formatMoney(draftPlanned)}</span> planned
                {draftBudget > 0 && (
                  <>
                    {' of '}
                    <span className="money">{formatMoney(draftBudget)}</span>
                    {' — '}
                    <span className="money">
                      {formatMoney(Math.abs(draftBudget - draftPlanned))}
                    </span>
                    {draftBudget - draftPlanned >= 0 ? ' unallocated' : ' over your budget'}
                  </>
                )}
              </div>
            </div>

            {planError && <div className="field__error">{planError}</div>}

            <div className="plan-editor__foot">
              <span className="plan-editor__spacer" />
              <Button variant="secondary" onClick={() => setEditingPlan(false)}>
                Cancel
              </Button>
              <Button onClick={savePlan}>Save budget</Button>
            </div>
          </div>
        ) : (
          <>
            <div className="budget-summary">
              <div className="budget-summary__head">
                <div>
                  <div className="budget-summary__label">Spent in {viewMonthName}</div>
                  <div className={cx('budget-summary__value', overBudget && 'budget-summary__value--over')}>
                    {formatMoney(spent)}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div className="budget-summary__label">
                    {budget > 0 ? (left >= 0 ? 'Left to spend' : 'Over budget') : 'No budget set'}
                  </div>
                  <div className={cx('budget-summary__value', overBudget && 'budget-summary__value--over')}>
                    {budget > 0 ? formatMoney(Math.abs(left)) : '—'}
                  </div>
                </div>
              </div>
              {budget > 0 && (
                <div className="budget-summary__track">
                  <div
                    className={cx('budget-summary__fill', overBudget && 'budget-summary__fill--over')}
                    style={{ width: `${Math.min(100, Math.round((spent / budget) * 100))}%` }}
                  />
                </div>
              )}
              <div className="budget-summary__note">
                {budget > 0 ? (
                  <>
                    <span className="money">{formatMoney(planned)}</span> of your{' '}
                    <span className="money">{formatMoney(budget)}</span> budget is assigned to categories
                    {unallocated > 0 ? (
                      <>
                        {' — '}
                        <span className="money">{formatMoney(unallocated)}</span> unallocated.
                      </>
                    ) : unallocated < 0 ? (
                      <>
                        {' — '}
                        <span className="money">{formatMoney(-unallocated)}</span> more than the budget.
                      </>
                    ) : (
                      '.'
                    )}
                  </>
                ) : (
                  'Set a monthly budget to track against.'
                )}
              </div>
            </div>

            <div style={{ marginTop: 8 }}>
              {lines.length ? (
                lines.map((line) => {
                  const over = line.left < 0;
                  const width = line.planned
                    ? Math.min(100, Math.round((line.actual / line.planned) * 100))
                    : 100;
                  return (
                    <div className="cat-row" key={line.name}>
                      <div className="cat-row__head">
                        <span className="cat-row__name">{line.name}</span>
                        <span className="cat-row__amount money">
                          {formatMoney(line.actual)}
                          {line.planned > 0 && (
                            <span className="cat-row__amount-plan"> / {formatMoneyShort(line.planned)}</span>
                          )}
                        </span>
                      </div>
                      <div className="cat-row__track">
                        <div
                          className={cx(
                            'cat-row__fill',
                            over && 'cat-row__fill--over',
                            line.unplanned && 'cat-row__fill--unplanned',
                          )}
                          style={{ width: `${width}%` }}
                        />
                      </div>
                      <div className={cx('cat-row__note', over && 'cat-row__note--over')}>
                        {line.unplanned
                          ? 'Not on your plan yet'
                          : over
                            ? `${formatMoney(-line.left)} over`
                            : line.left === 0
                              ? 'Right on plan'
                              : `${formatMoney(line.left)} left`}
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="page-subtitle">
                  No categories yet. Add a few and we'll track every dollar against them.
                </p>
              )}
            </div>
          </>
        )}
      </Card>

      {/* ---- Bills -------------------------------------------------------- */}
      <Card style={{ marginTop: 16 }} padding={24}>
        <div className="card-head">
          <h2 className="section-title">Bills</h2>
          {isCurrentMonth && (
            <Button
              variant="ghost"
              size="sm"
              icon={<Plus size={16} strokeWidth={STROKE} aria-hidden="true" />}
              onClick={openNewBill}
            >
              Add bill
            </Button>
          )}
        </div>

        <div className="bills-summary">
          <div className="bills-summary__item">
            <div className="bills-summary__label">Paid so far</div>
            <div className="bills-summary__value money">{formatMoney(flow.bills)}</div>
          </div>
          <div className="bills-summary__item">
            <div className="bills-summary__label">Still to come</div>
            <div className="bills-summary__value money">{formatMoney(flow.upcoming)}</div>
          </div>
          <div className="bills-summary__item">
            <div className="bills-summary__label">Every month</div>
            <div className="bills-summary__value money">{formatMoney(billsTotal(bills))}</div>
          </div>
        </div>

        <div style={{ marginTop: 4 }}>
          {statuses.length ? (
            statuses.map(({ bill, paid, payment }) => (
              <div className="bill-row" key={bill.id}>
                <span className="activity__icon">
                  <ActivityGlyph name={bill.icon} />
                </span>
                <span className="bill-row__text">
                  <span className="bill-row__name">{bill.name}</span>
                  <span className="bill-row__meta">
                    {bill.category} · due the {ordinal(bill.dueDay)}
                    {bill.autopay ? ' · autopay' : ''}
                  </span>
                </span>
                <span className="bill-row__amount money">{formatMoney(bill.amount)}</span>
                {paid ? (
                  <Badge tone="positive">Paid {payment ? shortDate(payment.date) : ''}</Badge>
                ) : (
                  <Badge tone={bill.dueDay < new Date().getDate() ? 'danger' : 'goal'}>
                    {dueLabel(bill.dueDay)}
                  </Badge>
                )}
                <span className="bill-row__actions">
                  {isCurrentMonth &&
                    (paid ? (
                      <Button variant="ghost" size="sm" onClick={() => markBillUnpaid(bill.id)}>
                        Undo
                      </Button>
                    ) : (
                      <Button variant="secondary" size="sm" onClick={() => onMarkPaid(bill)}>
                        Mark paid
                      </Button>
                    ))}
                  <IconButton
                    label={`Edit ${bill.name}`}
                    variant="ghost"
                    size={32}
                    onClick={() => openEditBill(bill)}
                  >
                    <Pencil size={16} strokeWidth={STROKE} aria-hidden="true" />
                  </IconButton>
                  <IconButton
                    label={`Delete ${bill.name}`}
                    variant="ghost"
                    size={32}
                    onClick={() => setDeletingBill(bill)}
                  >
                    <Trash2 size={16} strokeWidth={STROKE} aria-hidden="true" />
                  </IconButton>
                </span>
              </div>
            ))
          ) : (
            <p className="page-subtitle">
              No bills yet. Add the ones that come out every month and we'll watch for them.
            </p>
          )}
        </div>
      </Card>

      {/* ---- Bill dialog -------------------------------------------------- */}
      <Dialog
        open={billDialog !== 'closed'}
        title={billDialog === 'new' ? 'Add a bill' : 'Edit bill'}
        onClose={() => setBillDialog('closed')}
        actions={
          <>
            <Button variant="secondary" onClick={() => setBillDialog('closed')}>
              Cancel
            </Button>
            <Button onClick={submitBill}>{billDialog === 'new' ? 'Add bill' : 'Save changes'}</Button>
          </>
        }
      >
        <div className="form-grid">
          <Input
            label="What is it?"
            placeholder="Internet"
            value={billForm.name}
            onChange={(e) => {
              setBillForm((f) => ({ ...f, name: e.target.value }));
              setBillError(undefined);
            }}
          />
          <Input
            label="Amount each month"
            prefix="$"
            mono
            inputMode="decimal"
            placeholder="74"
            value={billForm.amount}
            onChange={(e) => {
              setBillForm((f) => ({ ...f, amount: e.target.value }));
              setBillError(undefined);
            }}
          />
          <Select
            label="Category"
            options={categoryOptions.length ? categoryOptions : ['Bills']}
            value={billForm.category}
            onChange={(e) => setBillForm((f) => ({ ...f, category: e.target.value }))}
            hint="Charges land in this category on your budget tracker."
          />
          <Input
            label="Day of the month it's due"
            mono
            inputMode="numeric"
            placeholder="1"
            value={billForm.dueDay}
            onChange={(e) => {
              setBillForm((f) => ({ ...f, dueDay: e.target.value }));
              setBillError(undefined);
            }}
            error={billError}
          />
          <Switch
            label="Comes out automatically"
            checked={billForm.autopay}
            onChange={(on) => setBillForm((f) => ({ ...f, autopay: on }))}
          />
        </div>
      </Dialog>

      <Dialog
        open={deletingBill !== null}
        title={deletingBill ? `Delete ${deletingBill.name}?` : 'Delete bill'}
        onClose={() => setDeletingBill(null)}
        actions={
          <>
            <Button variant="secondary" onClick={() => setDeletingBill(null)}>
              Keep it
            </Button>
            <Button variant="danger" onClick={confirmDeleteBill}>
              Delete bill
            </Button>
          </>
        }
      >
        This takes the bill off your list going forward. Charges already on your activity feed stay
        exactly where they are.
      </Dialog>
    </div>
  );
}
