import { Printer } from 'lucide-react';
import { Button, Card, GoalMeter, MonthPicker } from '../../components';
import { STROKE } from '../../components/icons';
import { monthKeyLabel, ordinal } from '../../lib/dates';
import { formatMoney, formatMoneyShort, formatSigned, percentOf } from '../../lib/money';
import {
  billStatuses,
  cashFlow,
  familyStash,
  incomeThisMonth,
  kidStashTotal,
  savedThisMonth,
  spendingByCategory,
  spentThisMonth,
  stashChangeThisMonth,
} from '../../lib/selectors';
import { useStashfam } from '../../state/StashfamProvider';

export function Report() {
  const {
    family,
    accounts,
    goals,
    ledger,
    bills,
    moveHistory,
    currentMove,
    viewMonth,
    viewMonthName,
    setViewMonth,
    availableMonths,
    monthKey,
  } = useStashfam();
  if (!family) return null;

  const stash = familyStash(accounts);
  const change = stashChangeThisMonth(ledger, viewMonth);
  const spent = spentThisMonth(ledger, viewMonth);
  const income = incomeThisMonth(ledger, viewMonth);
  const saved = savedThisMonth(ledger, viewMonth);
  const kidTotal = kidStashTotal(accounts);

  const flow = cashFlow(ledger, bills, viewMonth);
  const billLines = billStatuses(bills, ledger, viewMonth);

  const move =
    viewMonth === monthKey ? currentMove : moveHistory.find((m) => m.monthKey === viewMonth) ?? null;

  const byCategory = spendingByCategory(ledger, viewMonth);
  const categories = Object.entries(byCategory).sort((a, b) => b[1] - a[1]);
  const largest = categories[0]?.[1] ?? 0;

  return (
    <div className="report">
      <div className="page-head no-print" style={{ marginBottom: 20 }}>
        <div className="page-head__text">
          <h1 className="page-title">Reports</h1>
          <p className="page-subtitle">
            Pick a month, then print it or save it as a PDF from the print dialog.
          </p>
        </div>
        <MonthPicker months={availableMonths} value={viewMonth} onChange={setViewMonth} />
        <Button
          icon={<Printer size={18} strokeWidth={STROKE} aria-hidden="true" />}
          onClick={() => window.print()}
        >
          Print or save as PDF
        </Button>
      </div>

      <header className="report__header">
        <div>
          <div className="report__wordmark">stashfam</div>
          <div className="report__title">The {family.name} family — {monthKeyLabel(viewMonth)}</div>
          <div className="report__meta">
            Monthly summary · {family.plan} plan · every figure below is exact.
          </div>
        </div>
        <div className="report__header-figure">
          <div className="report__header-label">Family stash</div>
          <div className="report__header-value money">{formatMoney(stash)}</div>
        </div>
      </header>

      <section className="report__section">
        <h2 className="report__section-title">The month at a glance</h2>
        <div className="report__figures">
          <Card>
            <div className="stat__label">Money in</div>
            <div className="stat__value">{formatMoney(income)}</div>
            <div className="stat__note">Deposits and income</div>
          </Card>
          <Card>
            <div className="stat__label">Money out</div>
            <div className="stat__value">{formatMoney(spent)}</div>
            <div className="stat__note">
              {family.monthlyBudget > 0
                ? `of ${formatMoneyShort(family.monthlyBudget)} budget`
                : 'No budget set'}
            </div>
          </Card>
          <Card>
            <div className="stat__label">Stash change</div>
            <div className="stat__value">{formatSigned(change)}</div>
            <div className="stat__note">{formatMoney(saved)} of it went into goals</div>
          </Card>
        </div>
      </section>

      <section className="report__section">
        <h2 className="report__section-title">Where the money went</h2>
        <Card padding={24}>
          <div className="cat-row">
            <div className="cat-row__head">
              <span className="cat-row__name">Money in</span>
              <span className="cat-row__amount money">{formatMoney(flow.in)}</span>
            </div>
            <div className="cat-row__note">Income and deposits</div>
          </div>
          <div className="cat-row">
            <div className="cat-row__head">
              <span className="cat-row__name">Bills</span>
              <span className="cat-row__amount money">{formatMoney(flow.bills)}</span>
            </div>
            <div className="cat-row__note">
              {billLines.filter((b) => b.paid).length} of {billLines.length} recurring bills paid
              {flow.upcoming > 0 ? ` · ${formatMoney(flow.upcoming)} still to come` : ''}
            </div>
          </div>
          <div className="cat-row">
            <div className="cat-row__head">
              <span className="cat-row__name">Everyday spending</span>
              <span className="cat-row__amount money">{formatMoney(flow.everyday)}</span>
            </div>
            <div className="cat-row__note">Everything that isn't a recurring bill</div>
          </div>
          <div className="cat-row">
            <div className="cat-row__head">
              <span className="cat-row__name">Moved into goals and kid stashes</span>
              <span className="cat-row__amount money">{formatMoney(flow.moved)}</span>
            </div>
            <div className="cat-row__note">Still your money — just parked somewhere on purpose</div>
          </div>
          <div className="cat-row">
            <div className="cat-row__head">
              <span className="cat-row__name">Left over</span>
              <span className="cat-row__amount money">{formatSigned(flow.leftOver)}</span>
            </div>
            <div className="cat-row__note">What the family stash gained this month</div>
          </div>
        </Card>
      </section>

      <section className="report__section">
        <h2 className="report__section-title">Bills</h2>
        <Card padding={24}>
          {billLines.length ? (
            billLines.map(({ bill, paid }) => (
              <div className="cat-row" key={bill.id}>
                <div className="cat-row__head">
                  <span className="cat-row__name">{bill.name}</span>
                  <span className="cat-row__amount money">{formatMoney(bill.amount)}</span>
                </div>
                <div className="cat-row__note">
                  {bill.category} · due the {ordinal(bill.dueDay)} · {paid ? 'paid' : 'not yet paid'}
                </div>
              </div>
            ))
          ) : (
            <p className="page-subtitle">No recurring bills on file.</p>
          )}
        </Card>
      </section>

      <section className="report__section">
        <h2 className="report__section-title">Goal progress</h2>
        <Card padding={24}>
          {goals.length ? (
            <div className="goal-list" style={{ marginTop: 0 }}>
              {goals.map((g) => (
                <GoalMeter
                  key={g.id}
                  label={g.label}
                  owner={g.owner}
                  current={g.current}
                  target={g.target}
                  tone={g.tone}
                />
              ))}
            </div>
          ) : (
            <p className="page-subtitle">No goals on the books this month.</p>
          )}
        </Card>
      </section>

      <section className="report__section">
        <h2 className="report__section-title">Spending by category</h2>
        <Card padding={24}>
          {categories.length ? (
            categories.map(([name, amount]) => {
              const plan = family.categoryPlan?.[name];
              const over = plan !== undefined && amount > plan;
              const onPlan = plan !== undefined && amount === plan;
              return (
                <div className="cat-row" key={name}>
                  <div className="cat-row__head">
                    <span className="cat-row__name">{name}</span>
                    <span className="cat-row__amount money">{formatMoney(amount)}</span>
                  </div>
                  <div className="cat-row__track">
                    <div
                      className={over ? 'cat-row__fill cat-row__fill--over' : 'cat-row__fill'}
                      style={{ width: `${largest ? Math.round((amount / largest) * 100) : 0}%` }}
                    />
                  </div>
                  <div className="cat-row__note">
                    {plan === undefined
                      ? `${percentOf(amount, spent)}% of the month's spending`
                      : onPlan
                        ? `Exactly on the ${formatMoneyShort(plan)} plan`
                        : over
                          ? `${formatMoney(amount - plan)} over the ${formatMoneyShort(plan)} plan`
                          : `${formatMoney(plan - amount)} under the ${formatMoneyShort(plan)} plan`}
                  </div>
                </div>
              );
            })
          ) : (
            <p className="page-subtitle">No spending recorded this month.</p>
          )}
        </Card>
      </section>

      <section className="report__section">
        <h2 className="report__section-title">Kids</h2>
        <Card padding={24}>
          <div className="row row--between">
            <span className="member-row__name">Kids' stashes</span>
            <span className="member-row__amount money">{formatMoney(kidTotal)}</span>
          </div>
          <p className="page-subtitle">
            Kids see only their own stash and goal. Nothing on this page is visible to them.
          </p>
        </Card>
      </section>

      {move && (
        <section className="report__section">
          <h2 className="report__section-title">The move for {viewMonthName}</h2>
          <Card padding={24}>
            <div className="member-row__name">{move.headline}</div>
            <p className="page-subtitle">{move.detail}</p>
            <p className="page-subtitle">
              Status:{' '}
              {move.status === 'accepted' ? 'made' : move.status === 'dismissed' ? 'skipped' : 'still open'}.
            </p>
          </Card>
        </section>
      )}

      {moveHistory.length > 0 && (
        <section className="report__section">
          <h2 className="report__section-title">Move history</h2>
          <Card padding={24}>
            {[...(currentMove ? [currentMove] : []), ...moveHistory].map((m) => (
              <div className="cat-row" key={m.id}>
                <div className="cat-row__head">
                  <span className="cat-row__name">{m.headline}</span>
                  <span className="cat-row__amount money">
                    {m.amount > 0 ? formatMoneyShort(m.amount) : '—'}
                  </span>
                </div>
                <div className="cat-row__note">
                  {m.month} · {m.status === 'accepted' ? 'made' : m.status === 'dismissed' ? 'skipped' : 'still open'}
                </div>
              </div>
            ))}
          </Card>
        </section>
      )}

      <p className="report__footnote">
        Prepared by Stashfam for the {family.name} family. Figures cover {monthKeyLabel(viewMonth)} and are
        exact as of the moment this report was generated.
      </p>
    </div>
  );
}
