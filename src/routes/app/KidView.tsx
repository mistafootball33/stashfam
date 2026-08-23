import { Check, Clock, Lightbulb } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { AvatarDot, Badge, Card, GoalMeter } from '../../components';
import { ActivityGlyph, STROKE } from '../../components/icons';
import { cx } from '../../lib/cx';
import { isInMonth, monthKey, shortDate } from '../../lib/dates';
import { formatMoney, formatMoneyShort, formatSigned } from '../../lib/money';
import { choreStatus, choresForKid, earnedThisWeek, goalOutlook, goalsForKid, kidAccount } from '../../lib/selectors';
import { useStashfam } from '../../state/StashfamProvider';
import type { User } from '../../state/types';

/**
 * How much of the money picture a kid sees, by age. Younger kids get plain
 * amounts and big targets; older ones get the arithmetic and their own ledger.
 */
type KidTier = 'little' | 'middle' | 'older';

function tierFor(kid: User): KidTier {
  if (kid.age === undefined) return 'middle';
  if (kid.age < 9) return 'little';
  if (kid.age >= 14) return 'older';
  return 'middle';
}

/**
 * A kid's whole app: their stash, their goal, ways to earn, one lesson.
 * Coral-accented, single column, every tap target at least 48px.
 * Parents reach it read-only from Family; kids land here on sign-in.
 */
export function KidView() {
  const { kidId } = useParams();
  const { user, members, accounts, goals, transactions, data, submitChore } = useStashfam();

  const kid = kidId ? members.find((m) => m.id === kidId) : user;
  if (!kid) return null;

  const viewingOther = Boolean(kidId) && kidId !== user?.id;
  const tier = tierFor(kid);
  const account = kidAccount(accounts, kid.id);
  const goal = goalsForKid(goals, kid.id)[0];
  const outlook = goal ? goalOutlook(goal, transactions) : null;
  const chores = choresForKid(data.chores.filter((c) => c.kidId === kid.id), kid.id);
  const lesson = data.lessons.find((l) => l.kidId === kid.id);
  const earned = earnedThisWeek(data.chores, kid.id);
  const waiting = chores.filter((c) => choreStatus(c) === 'submitted').length;

  const myActivity = account
    ? transactions.filter((t) => t.accountId === account.id && isInMonth(t.date, monthKey())).slice(0, 5)
    : [];

  return (
    <div className={cx('kid-view', `kid-view--${tier}`)}>
      <div className="row">
        <AvatarDot initials={kid.initials} color={kid.color} size={48} />
        <div style={{ flex: 1 }}>
          <h1 className="page-title kid-view__hello">Hey {kid.name}!</h1>
          <p className="page-subtitle">
            {earned > 0
              ? `Your stash grew ${formatMoneyShort(earned)} this week.`
              : 'Do a job below and watch your stash grow.'}
          </p>
        </div>
        <Badge tone="kid">{viewingOther ? `${kid.name}'s view` : 'Kid view'}</Badge>
      </div>

      <Card tone="brand" style={{ marginTop: 20 }}>
        <div className="kid-view__stash-label">My stash</div>
        <div className="kid-view__stash money">{formatMoney(account?.balance ?? 0)}</div>
        {goal && (
          <div style={{ marginTop: 18 }}>
            <GoalMeter onDark label={goal.label} tone="accent" current={goal.current} target={goal.target} />
            {tier !== 'little' && outlook && (
              <div className="kid-view__outlook">
                {outlook.pace > 0
                  ? `At ${formatMoneyShort(outlook.pace)} a month, that's ${outlook.eta.toLowerCase()}.`
                  : 'Put something in and we’ll tell you how long it will take.'}
              </div>
            )}
          </div>
        )}
      </Card>

      <Card style={{ marginTop: 16 }}>
        <div className="card-head">
          <h2 className="section-title">Ways to earn</h2>
          {waiting > 0 && <Badge tone="info">{waiting} waiting</Badge>}
        </div>
        {chores.length ? (
          <div className="chore-list">
            {chores.map((c) => {
              const status = choreStatus(c);
              return (
                <button
                  key={c.id}
                  type="button"
                  className={cx('chore', status === 'approved' && 'is-done', status === 'submitted' && 'is-waiting')}
                  aria-pressed={status !== 'open'}
                  disabled={status === 'approved' || viewingOther}
                  onClick={() => submitChore(c.id)}
                >
                  <span className="chore__check">
                    {status === 'approved' && <Check size={13} strokeWidth={2.5} aria-hidden="true" />}
                    {status === 'submitted' && <Clock size={13} strokeWidth={2.25} aria-hidden="true" />}
                  </span>
                  <span className="chore__label">
                    {c.label}
                    {status === 'submitted' && <span className="chore__note">Waiting on a parent</span>}
                  </span>
                  <span className="chore__reward money">{formatMoneyShort(c.reward)}</span>
                </button>
              );
            })}
          </div>
        ) : (
          <p className="page-subtitle">Nothing on the list yet — ask a parent to add some jobs.</p>
        )}
      </Card>

      {tier === 'older' && myActivity.length > 0 && (
        <Card style={{ marginTop: 16 }} padding={0}>
          <h2 className="activity__title">Your money this month</h2>
          <div>
            {myActivity.map((t) => (
              <div className="activity__row" key={t.id}>
                <span className="activity__icon">
                  <ActivityGlyph name={t.icon} />
                </span>
                <span className="activity__text">
                  <span className="activity__name">{t.name}</span>
                  <span className="activity__meta">{shortDate(t.date)}</span>
                </span>
                <span className={t.amount > 0 ? 'activity__amount activity__amount--in' : 'activity__amount'}>
                  {formatSigned(t.amount)}
                </span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {lesson && (
        <Card className="lesson-card">
          <div className="lesson-card__inner">
            <span className="lesson-card__icon">
              <Lightbulb size={22} strokeWidth={STROKE} aria-hidden="true" />
            </span>
            <div>
              <div className="lesson-card__title">{lesson.title}</div>
              <div className="lesson-card__body">{lesson.body}</div>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
