import { Check, Lightbulb } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { AvatarDot, Badge, Card, GoalMeter } from '../../components';
import { STROKE } from '../../components/icons';
import { cx } from '../../lib/cx';
import { formatMoney, formatMoneyShort, toCents } from '../../lib/money';
import { goalsForKid, kidAccount } from '../../lib/selectors';
import { useStashfam } from '../../state/StashfamProvider';

/**
 * A kid's whole app: their stash, their goal, ways to earn, one lesson.
 * Coral-accented, single column, every tap target at least 48px.
 * Parents reach it read-write from Family; kids land here on sign-in.
 */
export function KidView() {
  const { kidId } = useParams();
  const { user, members, accounts, goals, data, toggleChore } = useStashfam();

  const kid = kidId ? members.find((m) => m.id === kidId) : user;
  if (!kid) return null;

  const account = kidAccount(accounts, kid.id);
  const goal = goalsForKid(goals, kid.id)[0];
  const chores = data.chores.filter((c) => c.kidId === kid.id);
  const lesson = data.lessons.find((l) => l.kidId === kid.id);
  const earned = toCents(chores.filter((c) => c.done).reduce((sum, c) => sum + c.reward, 0));
  const viewingOther = Boolean(kidId) && kidId !== user?.id;

  return (
    <div className="kid-view">
      <div className="row">
        <AvatarDot initials={kid.initials} color={kid.color} size={48} />
        <div style={{ flex: 1 }}>
          <h1 className="page-title" style={{ fontSize: 30 }}>
            Hey {kid.name}!
          </h1>
          <p className="page-subtitle">
            {earned > 0
              ? `Your stash grew ${formatMoneyShort(earned)} this week.`
              : 'Do a chore below and watch your stash grow.'}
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
          </div>
        )}
      </Card>

      <Card style={{ marginTop: 16 }}>
        <h2 className="section-title">Ways to earn</h2>
        {chores.length ? (
          <div className="chore-list">
            {chores.map((c) => (
              <button
                key={c.id}
                type="button"
                className={cx('chore', c.done && 'is-done')}
                aria-pressed={c.done}
                onClick={() => toggleChore(c.id)}
              >
                <span className="chore__check">
                  {c.done && <Check size={13} strokeWidth={2.5} aria-hidden="true" />}
                </span>
                <span className="chore__label">{c.label}</span>
                <span className="chore__reward money">{formatMoneyShort(c.reward)}</span>
              </button>
            ))}
          </div>
        ) : (
          <p className="page-subtitle">No chores on the list yet.</p>
        )}
      </Card>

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
