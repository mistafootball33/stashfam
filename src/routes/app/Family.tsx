import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Pencil, Plus, Trash2, X } from 'lucide-react';
import {
  AvatarDot,
  Badge,
  Button,
  Card,
  Dialog,
  GoalMeter,
  IconButton,
  Input,
  Select,
  Switch,
} from '../../components';
import { STROKE } from '../../components/icons';
import { formatMoney, formatMoneyShort, parseMoney } from '../../lib/money';
import {
  allowanceDue,
  choreStatus,
  choresAwaitingApproval,
  goalsForKid,
  kidAccount,
  kidStashTotal,
} from '../../lib/selectors';
import { useStashfam } from '../../state/StashfamProvider';
import { useToast } from '../../state/ToastProvider';
import type { AllowanceCadence, Chore, User } from '../../state/types';

interface MemberForm {
  name: string;
  email: string;
  password: string;
  role: 'parent' | 'kid';
  age: string;
  allowance: string;
  cadence: AllowanceCadence;
}

const EMPTY_MEMBER: MemberForm = {
  name: '',
  email: '',
  password: '',
  role: 'kid',
  age: '',
  allowance: '',
  cadence: 'weekly',
};

interface ChoreForm {
  kidId: string;
  label: string;
  reward: string;
  recurring: boolean;
}

export function Family() {
  const {
    user,
    members,
    accounts,
    goals,
    chores,
    addMember,
    updateMember,
    removeMember,
    addChore,
    updateChore,
    deleteChore,
    approveChore,
    declineChore,
    payAllowance,
  } = useStashfam();
  const { notify } = useToast();
  const navigate = useNavigate();

  const [memberDialog, setMemberDialog] = useState<'closed' | 'new' | User>('closed');
  const [memberForm, setMemberForm] = useState<MemberForm>(EMPTY_MEMBER);
  const [memberError, setMemberError] = useState<string | undefined>();
  const [removing, setRemoving] = useState<User | null>(null);

  const [choreDialog, setChoreDialog] = useState<'closed' | 'new' | Chore>('closed');
  const [choreForm, setChoreForm] = useState<ChoreForm>({ kidId: '', label: '', reward: '', recurring: true });
  const [choreError, setChoreError] = useState<string | undefined>();

  const parents = members.filter((m) => m.role === 'parent');
  const kids = members.filter((m) => m.role === 'kid');
  const waiting = choresAwaitingApproval(chores);

  /* ---- Members --------------------------------------------------------- */

  const openNewMember = () => {
    setMemberForm(EMPTY_MEMBER);
    setMemberError(undefined);
    setMemberDialog('new');
  };

  const openEditMember = (m: User) => {
    setMemberForm({
      name: m.name,
      email: m.email,
      password: '',
      role: m.role,
      age: m.age !== undefined ? String(m.age) : '',
      allowance: m.allowance !== undefined ? String(m.allowance) : '',
      cadence: m.allowanceCadence ?? 'weekly',
    });
    setMemberError(undefined);
    setMemberDialog(m);
  };

  const submitMember = () => {
    const isKid = memberForm.role === 'kid';
    const age = memberForm.age ? Number(memberForm.age) : undefined;
    const allowance = memberForm.allowance ? parseMoney(memberForm.allowance) ?? undefined : undefined;

    if (age !== undefined && (!Number.isFinite(age) || age < 1 || age > 25)) {
      return setMemberError('Enter an age between 1 and 25.');
    }

    if (memberDialog === 'new') {
      const result = addMember({
        name: memberForm.name,
        email: memberForm.email,
        password: memberForm.password,
        role: memberForm.role,
        age: isKid ? age : undefined,
        allowance: isKid ? allowance : undefined,
        allowanceCadence: isKid ? memberForm.cadence : undefined,
      });
      if (!result.ok) return setMemberError(result.error);
      notify({
        tone: 'positive',
        title: `${memberForm.name.trim()} is in`,
        body: isKid ? 'They have a stash of their own now.' : 'They can sign in with that email.',
      });
    } else if (memberDialog !== 'closed') {
      const result = updateMember(memberDialog.id, {
        name: memberForm.name,
        email: memberForm.email,
        password: memberForm.password || undefined,
        age: isKid ? age : undefined,
        allowance: isKid ? allowance : undefined,
        allowanceCadence: isKid ? memberForm.cadence : undefined,
      });
      if (!result.ok) return setMemberError(result.error);
      notify({ tone: 'positive', title: 'Saved', body: `${memberForm.name.trim()} is up to date.` });
    }
    setMemberDialog('closed');
  };

  const confirmRemove = () => {
    if (!removing) return;
    const result = removeMember(removing.id);
    if (!result.ok) {
      notify({ tone: 'danger', title: "Can't remove them", body: result.error });
      setRemoving(null);
      return;
    }
    notify({
      tone: 'info',
      title: `${removing.name} is off the account`,
      body: removing.role === 'kid' ? 'Their stash went back to the family.' : 'They can no longer sign in.',
    });
    setRemoving(null);
  };

  /* ---- Chores ---------------------------------------------------------- */

  const openNewChore = (kidId: string) => {
    setChoreForm({ kidId, label: '', reward: '', recurring: true });
    setChoreError(undefined);
    setChoreDialog('new');
  };

  const openEditChore = (c: Chore) => {
    setChoreForm({ kidId: c.kidId, label: c.label, reward: String(c.reward), recurring: c.recurring });
    setChoreError(undefined);
    setChoreDialog(c);
  };

  const submitChoreForm = () => {
    const reward = parseMoney(choreForm.reward);
    if (!choreForm.label.trim()) return setChoreError('What is the job?');
    if (reward === null || reward <= 0) return setChoreError('Enter an amount above $0.00.');

    if (choreDialog === 'new') {
      addChore({ kidId: choreForm.kidId, label: choreForm.label, reward, recurring: choreForm.recurring });
      notify({ tone: 'positive', title: 'Job added', body: `${choreForm.label.trim()} — ${formatMoney(reward)}.` });
    } else if (choreDialog !== 'closed') {
      updateChore(choreDialog.id, { label: choreForm.label, reward, recurring: choreForm.recurring });
      notify({ tone: 'positive', title: 'Job updated', body: `${choreForm.label.trim()} is up to date.` });
    }
    setChoreDialog('closed');
  };

  const onApprove = (chore: Chore) => {
    const result = approveChore(chore.id);
    if (!result.ok) {
      notify({ tone: 'danger', title: "Couldn't pay it", body: result.error });
      return;
    }
    const kid = members.find((m) => m.id === chore.kidId);
    notify({
      tone: 'positive',
      title: 'Paid',
      body: `${formatMoney(chore.reward)} into ${kid?.name ?? 'their'} stash for ${chore.label.toLowerCase()}.`,
    });
  };

  const onPayAllowance = (kid: User) => {
    const result = payAllowance(kid.id);
    if (!result.ok) {
      notify({ tone: 'danger', title: "Couldn't pay it", body: result.error });
      return;
    }
    notify({
      tone: 'positive',
      title: 'Allowance paid',
      body: `${formatMoney(kid.allowance ?? 0)} into ${kid.name}'s stash.`,
    });
  };

  const isKidForm = memberForm.role === 'kid';

  return (
    <div>
      <div className="page-head">
        <div className="page-head__text">
          <h1 className="page-title">Family</h1>
          <p className="page-subtitle">Everyone in the fam, what each of them sees, and what they've earned.</p>
        </div>
        <Button icon={<Plus size={18} strokeWidth={STROKE} aria-hidden="true" />} onClick={openNewMember}>
          Add someone
        </Button>
      </div>

      {waiting.length > 0 && (
        <Card style={{ marginTop: 24 }} padding={24}>
          <div className="card-head">
            <h2 className="section-title">Waiting on you</h2>
            <Badge tone="info">{waiting.length}</Badge>
          </div>
          <div style={{ marginTop: 6 }}>
            {waiting.map((c) => {
              const kid = members.find((m) => m.id === c.kidId);
              return (
                <div className="approval-row" key={c.id}>
                  {kid && <AvatarDot initials={kid.initials} color={kid.color} size={32} />}
                  <span className="bill-row__text">
                    <span className="bill-row__name">{c.label}</span>
                    <span className="bill-row__meta">{kid?.name} says it's done</span>
                  </span>
                  <span className="bill-row__amount money">{formatMoney(c.reward)}</span>
                  <span className="bill-row__actions">
                    <Button
                      variant="secondary"
                      size="sm"
                      icon={<X size={15} strokeWidth={STROKE} aria-hidden="true" />}
                      onClick={() => declineChore(c.id)}
                    >
                      Not yet
                    </Button>
                    <Button
                      size="sm"
                      icon={<Check size={15} strokeWidth={STROKE} aria-hidden="true" />}
                      onClick={() => onApprove(c)}
                    >
                      Approve and pay
                    </Button>
                  </span>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      <div className="dash-grid">
        <div>
          <Card padding={24}>
            <h2 className="section-title">Kids</h2>
            {kids.length ? (
              <div>
                {kids.map((kid) => {
                  const account = kidAccount(accounts, kid.id);
                  const goal = goalsForKid(goals, kid.id)[0];
                  const kidChores = chores.filter((c) => c.kidId === kid.id);
                  const due = allowanceDue(kid);
                  return (
                    <div key={kid.id} className="kid-block">
                      <div className="row">
                        <AvatarDot initials={kid.initials} color={kid.color} size={36} />
                        <div style={{ flex: 1 }}>
                          <div className="member-row__name">
                            {kid.name}
                            {kid.age !== undefined && <span className="member-row__age"> · {kid.age}</span>}
                          </div>
                          <div className="member-row__meta">{kid.email}</div>
                        </div>
                        <span className="member-row__amount money">{formatMoney(account?.balance ?? 0)}</span>
                        <span className="bill-row__actions">
                          <IconButton
                            label={`Edit ${kid.name}`}
                            variant="ghost"
                            size={30}
                            onClick={() => openEditMember(kid)}
                          >
                            <Pencil size={15} strokeWidth={STROKE} aria-hidden="true" />
                          </IconButton>
                          <IconButton
                            label={`Remove ${kid.name}`}
                            variant="ghost"
                            size={30}
                            onClick={() => setRemoving(kid)}
                          >
                            <Trash2 size={15} strokeWidth={STROKE} aria-hidden="true" />
                          </IconButton>
                        </span>
                      </div>

                      {goal && (
                        <div style={{ marginTop: 14 }}>
                          <GoalMeter label={goal.label} current={goal.current} target={goal.target} tone="kid" />
                        </div>
                      )}

                      {kid.allowance ? (
                        <div className="allowance-row">
                          <span className="bill-row__meta">
                            {formatMoney(kid.allowance)} {kid.allowanceCadence ?? 'weekly'}
                          </span>
                          {due ? (
                            <Button variant="secondary" size="sm" onClick={() => onPayAllowance(kid)}>
                              Pay allowance
                            </Button>
                          ) : (
                            <Badge tone="positive">Paid this {kid.allowanceCadence === 'monthly' ? 'month' : 'week'}</Badge>
                          )}
                        </div>
                      ) : null}

                      <div className="chore-admin">
                        <div className="card-head">
                          <span className="chore-admin__title">Jobs</span>
                          <Button
                            variant="ghost"
                            size="sm"
                            icon={<Plus size={15} strokeWidth={STROKE} aria-hidden="true" />}
                            onClick={() => openNewChore(kid.id)}
                          >
                            Add a job
                          </Button>
                        </div>
                        {kidChores.length ? (
                          kidChores.map((c) => {
                            const status = choreStatus(c);
                            return (
                              <div className="chore-admin__row" key={c.id}>
                                <span className="bill-row__text">
                                  <span className="bill-row__name">{c.label}</span>
                                  <span className="bill-row__meta">
                                    {c.recurring ? 'Every week' : 'One-off'} ·{' '}
                                    {status === 'approved' ? 'done and paid' : status === 'submitted' ? 'waiting on you' : 'not done yet'}
                                  </span>
                                </span>
                                <span className="bill-row__amount money">{formatMoneyShort(c.reward)}</span>
                                <span className="bill-row__actions">
                                  <IconButton
                                    label={`Edit ${c.label}`}
                                    variant="ghost"
                                    size={30}
                                    onClick={() => openEditChore(c)}
                                  >
                                    <Pencil size={15} strokeWidth={STROKE} aria-hidden="true" />
                                  </IconButton>
                                  <IconButton
                                    label={`Delete ${c.label}`}
                                    variant="ghost"
                                    size={30}
                                    onClick={() => deleteChore(c.id)}
                                  >
                                    <Trash2 size={15} strokeWidth={STROKE} aria-hidden="true" />
                                  </IconButton>
                                </span>
                              </div>
                            );
                          })
                        ) : (
                          <p className="bill-row__meta" style={{ paddingTop: 6 }}>
                            No jobs yet. Add one and they can start earning.
                          </p>
                        )}
                      </div>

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
              <div className="empty-state">
                <div className="empty-state__title">No kids on the account yet</div>
                <p className="empty-state__body">
                  Add them and they get their own sign-in, their own stash, and a view built for their age.
                </p>
                <div style={{ marginTop: 18 }}>
                  <Button onClick={openNewMember}>Add a kid</Button>
                </div>
              </div>
            )}
          </Card>
        </div>

        <div>
          <Card padding={24}>
            <h2 className="section-title">Parents</h2>
            <div style={{ marginTop: 8 }}>
              {parents.map((p) => (
                <div key={p.id} className="member-row">
                  <AvatarDot initials={p.initials} color={p.color} size={36} />
                  <div style={{ flex: 1 }}>
                    <div className="member-row__name">
                      {p.name}
                      {p.id === user?.id && <span className="member-row__age"> · you</span>}
                    </div>
                    <div className="member-row__meta">{p.email}</div>
                  </div>
                  <span className="bill-row__actions">
                    <IconButton label={`Edit ${p.name}`} variant="ghost" size={30} onClick={() => openEditMember(p)}>
                      <Pencil size={15} strokeWidth={STROKE} aria-hidden="true" />
                    </IconButton>
                    {p.id !== user?.id && (
                      <IconButton
                        label={`Remove ${p.name}`}
                        variant="ghost"
                        size={30}
                        onClick={() => setRemoving(p)}
                      >
                        <Trash2 size={15} strokeWidth={STROKE} aria-hidden="true" />
                      </IconButton>
                    )}
                  </span>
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

      {/* ---- Member dialog ------------------------------------------------ */}
      <Dialog
        open={memberDialog !== 'closed'}
        title={memberDialog === 'new' ? 'Add someone to the fam' : 'Edit person'}
        onClose={() => setMemberDialog('closed')}
        actions={
          <>
            <Button variant="secondary" onClick={() => setMemberDialog('closed')}>
              Cancel
            </Button>
            <Button onClick={submitMember}>{memberDialog === 'new' ? 'Add them' : 'Save changes'}</Button>
          </>
        }
      >
        <div className="form-grid">
          {memberDialog === 'new' && (
            <Select
              label="Are they a parent or a kid?"
              options={[
                { label: 'Kid — their own stash and view', value: 'kid' },
                { label: 'Parent — sees everything', value: 'parent' },
              ]}
              value={memberForm.role}
              onChange={(e) => setMemberForm((f) => ({ ...f, role: e.target.value as 'parent' | 'kid' }))}
            />
          )}
          <Input
            label="Name"
            placeholder="Maya"
            value={memberForm.name}
            onChange={(e) => {
              setMemberForm((f) => ({ ...f, name: e.target.value }));
              setMemberError(undefined);
            }}
          />
          <Input
            label="Email they sign in with"
            type="email"
            placeholder="maya@rivera.family"
            value={memberForm.email}
            onChange={(e) => {
              setMemberForm((f) => ({ ...f, email: e.target.value }));
              setMemberError(undefined);
            }}
          />
          <Input
            label={memberDialog === 'new' ? 'Password' : 'New password (leave blank to keep it)'}
            type="password"
            placeholder="At least 6 characters"
            value={memberForm.password}
            onChange={(e) => {
              setMemberForm((f) => ({ ...f, password: e.target.value }));
              setMemberError(undefined);
            }}
            error={memberError}
          />
          {isKidForm && (
            <>
              <Input
                label="Age"
                mono
                inputMode="numeric"
                placeholder="11"
                value={memberForm.age}
                onChange={(e) => {
                  setMemberForm((f) => ({ ...f, age: e.target.value }));
                  setMemberError(undefined);
                }}
                hint="Under 9 gets a simpler view; 14 and up sees their own ledger."
              />
              <Input
                label="Allowance (optional)"
                prefix="$"
                mono
                inputMode="decimal"
                placeholder="10"
                value={memberForm.allowance}
                onChange={(e) => setMemberForm((f) => ({ ...f, allowance: e.target.value }))}
              />
              <Select
                label="How often"
                options={[
                  { label: 'Every week', value: 'weekly' },
                  { label: 'Every month', value: 'monthly' },
                ]}
                value={memberForm.cadence}
                onChange={(e) => setMemberForm((f) => ({ ...f, cadence: e.target.value as AllowanceCadence }))}
              />
            </>
          )}
        </div>
      </Dialog>

      <Dialog
        open={removing !== null}
        title={removing ? `Remove ${removing.name}?` : 'Remove person'}
        onClose={() => setRemoving(null)}
        actions={
          <>
            <Button variant="secondary" onClick={() => setRemoving(null)}>
              Keep them
            </Button>
            <Button variant="danger" onClick={confirmRemove}>
              Remove them
            </Button>
          </>
        }
      >
        {removing?.role === 'kid'
          ? `${removing.name} loses their sign-in, and their goals and jobs go with them. Whatever is in their stash comes back to the family.`
          : `${removing?.name} won't be able to sign in any more. Nothing they recorded is removed.`}
      </Dialog>

      {/* ---- Chore dialog ------------------------------------------------- */}
      <Dialog
        open={choreDialog !== 'closed'}
        title={choreDialog === 'new' ? 'Add a job' : 'Edit job'}
        onClose={() => setChoreDialog('closed')}
        actions={
          <>
            <Button variant="secondary" onClick={() => setChoreDialog('closed')}>
              Cancel
            </Button>
            <Button onClick={submitChoreForm}>{choreDialog === 'new' ? 'Add it' : 'Save changes'}</Button>
          </>
        }
      >
        <div className="form-grid">
          <Input
            label="What's the job?"
            placeholder="Water the garden"
            value={choreForm.label}
            onChange={(e) => {
              setChoreForm((f) => ({ ...f, label: e.target.value }));
              setChoreError(undefined);
            }}
          />
          <Input
            label="What it pays"
            prefix="$"
            mono
            inputMode="decimal"
            placeholder="2"
            value={choreForm.reward}
            onChange={(e) => {
              setChoreForm((f) => ({ ...f, reward: e.target.value }));
              setChoreError(undefined);
            }}
            error={choreError}
            hint={choreError ? undefined : 'Nothing is paid until you approve it.'}
          />
          <Switch
            label="Comes back every week"
            checked={choreForm.recurring}
            onChange={(on) => setChoreForm((f) => ({ ...f, recurring: on }))}
          />
        </div>
      </Dialog>
    </div>
  );
}
