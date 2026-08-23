import { useNavigate } from 'react-router-dom';
import { AvatarDot, Badge, Button, Card, GoalMeter } from '../../components';
import { formatMoney } from '../../lib/money';
import { goalsForKid, kidAccount, kidStashTotal } from '../../lib/selectors';
import { useStashfam } from '../../state/StashfamProvider';

export function Family() {
  const { members, accounts, goals } = useStashfam();
  const navigate = useNavigate();

  const parents = members.filter((m) => m.role === 'parent');
  const kids = members.filter((m) => m.role === 'kid');

  return (
    <div>
      <div className="page-head">
        <div className="page-head__text">
          <h1 className="page-title">Family</h1>
          <p className="page-subtitle">Everyone in the fam, and what each of them sees.</p>
        </div>
      </div>

      <div className="dash-grid">
        <Card>
          <h2 className="section-title">Kids</h2>
          {kids.length ? (
            <div style={{ marginTop: 8 }}>
              {kids.map((kid) => {
                const account = kidAccount(accounts, kid.id);
                const goal = goalsForKid(goals, kid.id)[0];
                return (
                  <div key={kid.id} className="kid-block">
                    <div className="row">
                      <AvatarDot initials={kid.initials} color={kid.color} size={36} />
                      <div style={{ flex: 1 }}>
                        <div className="member-row__name">{kid.name}</div>
                        <div className="member-row__meta">{kid.email}</div>
                      </div>
                      <span className="member-row__amount money">{formatMoney(account?.balance ?? 0)}</span>
                    </div>
                    {goal && (
                      <div style={{ marginTop: 14 }}>
                        <GoalMeter
                          label={goal.label}
                          current={goal.current}
                          target={goal.target}
                          tone="kid"
                        />
                      </div>
                    )}
                    <div className="goal-card__actions">
                      <Button variant="secondary" size="sm" onClick={() => navigate(`/app/kid/${kid.id}`)}>
                        Open {kid.name}'s view
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="page-subtitle">No kids on the account yet.</p>
          )}
        </Card>

        <div>
          <Card>
            <h2 className="section-title">Parents</h2>
            <div style={{ marginTop: 8 }}>
              {parents.map((p) => (
                <div key={p.id} className="member-row">
                  <AvatarDot initials={p.initials} color={p.color} size={36} />
                  <div style={{ flex: 1 }}>
                    <div className="member-row__name">{p.name}</div>
                    <div className="member-row__meta">{p.email}</div>
                  </div>
                  <Badge tone="positive">Full access</Badge>
                </div>
              ))}
            </div>
          </Card>

          <Card style={{ marginTop: 16 }}>
            <div className="stat__label">Kids' stashes</div>
            <div className="stat__value">{formatMoney(kidStashTotal(accounts))}</div>
            <div className="stat__note">Kids only ever see their own.</div>
          </Card>
        </div>
      </div>
    </div>
  );
}
