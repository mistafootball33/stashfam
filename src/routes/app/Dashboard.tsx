import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, Card, GoalMeter, MoveCard, Tabs } from '../../components';
import { ActivityGlyph } from '../../components/icons';
import { greeting } from '../../lib/dates';
import { formatMoney, formatMoneyShort, formatSigned, formatSignedShort } from '../../lib/money';
import {
  familyGoals,
  familyStash,
  kidAccount,
  kidStashTotal,
  savedThisMonth,
  spentThisMonth,
  stashChangeThisMonth,
} from '../../lib/selectors';
import { useStashfam } from '../../state/StashfamProvider';
import { useToast } from '../../state/ToastProvider';

export function Dashboard() {
  const {
    user,
    family,
    members,
    accounts,
    goals,
    transactions,
    currentMove,
    monthKey,
    monthName,
    acceptMove,
    dismissMove,
  } = useStashfam();
  const { notify } = useToast();
  const navigate = useNavigate();
  const [view, setView] = useState<'Family' | 'Just me'>('Family');

  if (!family || !user) return null;

  const justMe = view === 'Just me';
  const stash = familyStash(accounts);
  const change = stashChangeThisMonth(transactions, monthKey);
  const spent = spentThisMonth(transactions, monthKey);
  const saved = savedThisMonth(transactions, monthKey);
  const kidTotal = kidStashTotal(accounts);
  const kids = members.filter((m) => m.role === 'kid');
  const shownGoals = justMe ? familyGoals(goals) : goals;
  const activity = transactions.slice(0, 4);

  const onAccept = () => {
    acceptMove();
    if (currentMove) {
      notify({
        tone: 'positive',
        title: 'Move made',
        body:
          currentMove.amount > 0
            ? `${formatMoney(currentMove.amount)} moved. Your fam is one step closer.`
            : 'Logged. Nice work.',
      });
    }
  };

  const onDismiss = () => {
    dismissMove();
    notify({ tone: 'info', title: 'Skipped for now', body: `We'll bring you a fresh move next month.` });
  };

  return (
    <div>
      <div className="page-head">
        <div className="page-head__text">
          <h1 className="page-title">
            {greeting()}, {family.name}s
          </h1>
          <p className="page-subtitle">Here's where the fam stands in {monthName}.</p>
        </div>
        <Tabs
          tabs={['Family', 'Just me']}
          active={view}
          onChange={(t) => setView(t as 'Family' | 'Just me')}
          label="Dashboard view"
        />
      </div>

      <div style={{ marginTop: 24 }}>
        {currentMove && currentMove.status !== 'dismissed' ? (
          <MoveCard
            month={currentMove.month}
            headline={currentMove.headline}
            detail={currentMove.detail}
            amount={currentMove.amount > 0 ? formatMoneyShort(currentMove.amount) : undefined}
            accepted={currentMove.status === 'accepted'}
            onAccept={onAccept}
            onDismiss={onDismiss}
          />
        ) : (
          <Card tone="brand" padding={24}>
            <div className="move-card__eyebrow">Your move · {monthName}</div>
            <div className="move-card__headline">
              {currentMove ? 'No move on the table this month' : 'Your first move is on its way'}
            </div>
            <div className="move-card__detail">
              {currentMove
                ? `You skipped this one. We'll bring you a fresh move at the start of next month.`
                : `Add a goal and a month of spending, and we'll hand you one concrete move.`}
            </div>
          </Card>
        )}
      </div>

      <div className="stat-grid">
        <Card>
          <div className="stat__label">Family stash</div>
          <div className="stat__value">{formatMoney(stash)}</div>
          <div className={change >= 0 ? 'stat__note stat__note--positive' : 'stat__note stat__note--danger'}>
            {change === 0 ? 'No change this month' : `${formatSignedShort(change)} this month`}
          </div>
        </Card>

        <Card>
          <div className="stat__label">Spent in {monthName}</div>
          <div className="stat__value">{formatMoneyShort(spent)}</div>
          <div className="stat__note">
            {family.monthlyBudget > 0
              ? `of ${formatMoneyShort(family.monthlyBudget)} budget`
              : 'No budget set yet'}
          </div>
        </Card>

        {justMe ? (
          <Card>
            <div className="stat__label">Saved in {monthName}</div>
            <div className="stat__value">{formatMoney(saved)}</div>
            <div className="stat__note">Moved into goals</div>
          </Card>
        ) : (
          <Card>
            <div className="stat__label">Kids' stashes</div>
            <div className="stat__value">{formatMoney(kidTotal)}</div>
            <div className="stat__note">
              {kids.length
                ? kids
                    .map((k) => `${k.name} ${formatMoneyShort(kidAccount(accounts, k.id)?.balance ?? 0)}`)
                    .join(' · ')
                : 'No kid stashes yet'}
            </div>
          </Card>
        )}
      </div>

      <div className="dash-grid">
        <Card>
          <div className="card-head">
            <h2 className="section-title">Family goals</h2>
            <Button variant="ghost" size="sm" onClick={() => navigate('/app/goals')}>
              See all
            </Button>
          </div>
          {shownGoals.length ? (
            <div className="goal-list">
              {shownGoals.slice(0, 3).map((g) => (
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
            <p className="page-subtitle" style={{ marginTop: 12 }}>
              No goals yet. <Link to="/app/goals">Start one</Link> and the fam can watch it fill.
            </p>
          )}
        </Card>

        <Card padding={0}>
          <h2 className="activity__title">Recent activity</h2>
          <div>
            {activity.length ? (
              activity.map((t) => (
                <div className="activity__row" key={t.id}>
                  <span className="activity__icon">
                    <ActivityGlyph name={t.icon} />
                  </span>
                  <span className="activity__text">
                    <span className="activity__name">{t.name}</span>
                    <span className="activity__meta">{t.category}</span>
                  </span>
                  <span className={t.amount > 0 ? 'activity__amount activity__amount--in' : 'activity__amount'}>
                    {formatSigned(t.amount)}
                  </span>
                </div>
              ))
            ) : (
              <div className="activity__row">
                <span className="activity__meta">Nothing yet this month.</span>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
