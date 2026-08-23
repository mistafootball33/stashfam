import { useMemo, useState } from 'react';
import { ArrowLeftRight, Pencil, Plus, Trash2 } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  Dialog,
  IconButton,
  Input,
  MonthPicker,
  Select,
  Tag,
} from '../../components';
import { ActivityGlyph, STROKE } from '../../components/icons';
import { cx } from '../../lib/cx';
import { isInMonth, shortDate } from '../../lib/dates';
import { formatMoney, formatMoneyShort, formatSigned, parseMoney } from '../../lib/money';
import { familyStash, spendingByCategory } from '../../lib/selectors';
import { useStashfam } from '../../state/StashfamProvider';
import { useToast } from '../../state/ToastProvider';
import type { Account, Transaction } from '../../state/types';

type Direction = 'out' | 'in';

interface TxForm {
  date: string;
  name: string;
  category: string;
  amount: string;
  accountId: string;
  direction: Direction;
}

interface AccountForm {
  name: string;
  kind: 'checking' | 'savings';
  balance: string;
}

const KIND_LABEL: Record<Account['kind'], string> = {
  checking: 'Checking',
  savings: 'Savings',
  kid: 'Kid stash',
};

export function Accounts() {
  const {
    accounts,
    transactions,
    ledger,
    family,
    viewMonth,
    viewMonthName,
    setViewMonth,
    availableMonths,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    addAccount,
    updateAccount,
    deleteAccount,
    transfer,
  } = useStashfam();
  const { notify } = useToast();

  const [filter, setFilter] = useState<string>('all');

  const [txDialog, setTxDialog] = useState<'closed' | 'new' | Transaction>('closed');
  const [txForm, setTxForm] = useState<TxForm>(emptyTx(accounts));
  const [txError, setTxError] = useState<string | undefined>();
  const [deletingTx, setDeletingTx] = useState<Transaction | null>(null);

  const [accountDialog, setAccountDialog] = useState<'closed' | 'new' | Account>('closed');
  const [accountForm, setAccountForm] = useState<AccountForm>({ name: '', kind: 'checking', balance: '' });
  const [accountError, setAccountError] = useState<string | undefined>();
  const [deletingAccount, setDeletingAccount] = useState<Account | null>(null);

  const [transferOpen, setTransferOpen] = useState(false);
  const [transferForm, setTransferForm] = useState({ from: '', to: '', amount: '' });
  const [transferError, setTransferError] = useState<string | undefined>();

  const categories = useMemo(() => {
    const fromPlan = Object.keys(family?.categoryPlan ?? {});
    const fromSpend = Object.keys(spendingByCategory(ledger, viewMonth));
    const known = [...new Set([...fromPlan, ...fromSpend, 'Income', 'Other'])];
    return known.sort();
  }, [family?.categoryPlan, ledger, viewMonth]);

  const monthRows = useMemo(
    () =>
      transactions
        .filter((t) => isInMonth(t.date, viewMonth))
        .filter((t) => filter === 'all' || t.accountId === filter),
    [transactions, viewMonth, filter],
  );

  const monthIn = monthRows.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0);
  const monthOut = monthRows.filter((t) => t.amount < 0).reduce((s, t) => s + Math.abs(t.amount), 0);

  const accountName = (id: string) => accounts.find((a) => a.id === id)?.name ?? 'Unknown account';

  /* ---- Transactions ---------------------------------------------------- */

  const openNewTx = () => {
    setTxForm(emptyTx(accounts, viewMonth));
    setTxError(undefined);
    setTxDialog('new');
  };

  const openEditTx = (t: Transaction) => {
    setTxForm({
      date: t.date,
      name: t.name,
      category: t.category,
      amount: String(Math.abs(t.amount)),
      accountId: t.accountId,
      direction: t.amount > 0 ? 'in' : 'out',
    });
    setTxError(undefined);
    setTxDialog(t);
  };

  const submitTx = () => {
    const value = parseMoney(txForm.amount);
    if (!txForm.name.trim()) return setTxError('What was it for?');
    if (value === null || value <= 0) return setTxError('Enter an amount above $0.00.');

    const input = {
      date: txForm.date,
      name: txForm.name,
      category: txForm.category,
      amount: txForm.direction === 'in' ? value : -value,
      accountId: txForm.accountId,
    };

    const result =
      txDialog === 'new'
        ? addTransaction(input)
        : txDialog !== 'closed'
          ? updateTransaction(txDialog.id, input)
          : { ok: false as const, error: 'Nothing to save.' };

    if (!result.ok) return setTxError(result.error);

    notify({
      tone: 'positive',
      title: txDialog === 'new' ? 'Recorded' : 'Updated',
      body: `${input.name.trim()} — ${formatSigned(input.amount)}.`,
    });
    setTxDialog('closed');
  };

  const confirmDeleteTx = () => {
    if (!deletingTx) return;
    deleteTransaction(deletingTx.id);
    notify({
      tone: 'info',
      title: 'Deleted',
      body: `${deletingTx.name} is gone and the balance is back where it was.`,
    });
    setDeletingTx(null);
  };

  /* ---- Accounts -------------------------------------------------------- */

  const openNewAccount = () => {
    setAccountForm({ name: '', kind: 'savings', balance: '' });
    setAccountError(undefined);
    setAccountDialog('new');
  };

  const openEditAccount = (a: Account) => {
    setAccountForm({
      name: a.name,
      kind: a.kind === 'kid' ? 'checking' : a.kind,
      balance: String(a.balance),
    });
    setAccountError(undefined);
    setAccountDialog(a);
  };

  const submitAccount = () => {
    const balance = parseMoney(accountForm.balance);
    if (!accountForm.name.trim()) return setAccountError('Give the account a name.');
    if (balance === null) return setAccountError("Enter what's in it, or 0.");

    if (accountDialog === 'new') {
      addAccount({ name: accountForm.name, kind: accountForm.kind, balance });
      notify({ tone: 'positive', title: 'Account added', body: `${accountForm.name.trim()} is on the books.` });
    } else if (accountDialog !== 'closed') {
      updateAccount(accountDialog.id, { name: accountForm.name, kind: accountForm.kind, balance });
      notify({ tone: 'positive', title: 'Account updated', body: `${accountForm.name.trim()} is up to date.` });
    }
    setAccountDialog('closed');
  };

  const confirmDeleteAccount = () => {
    if (!deletingAccount) return;
    const result = deleteAccount(deletingAccount.id);
    if (!result.ok) {
      notify({ tone: 'danger', title: "Can't delete that", body: result.error });
      setDeletingAccount(null);
      return;
    }
    notify({
      tone: 'info',
      title: 'Account removed',
      body: `${deletingAccount.name} and its history are gone.`,
    });
    setDeletingAccount(null);
  };

  /* ---- Transfer -------------------------------------------------------- */

  const openTransfer = () => {
    const family = accounts.filter((a) => a.kind !== 'kid');
    setTransferForm({ from: family[0]?.id ?? '', to: family[1]?.id ?? '', amount: '' });
    setTransferError(undefined);
    setTransferOpen(true);
  };

  const submitTransfer = () => {
    const value = parseMoney(transferForm.amount);
    if (value === null || value <= 0) return setTransferError('Enter an amount above $0.00.');
    const result = transfer(transferForm.from, transferForm.to, value);
    if (!result.ok) return setTransferError(result.error);

    notify({
      tone: 'positive',
      title: 'Money moved',
      body: `${formatMoney(value)} from ${accountName(transferForm.from)} to ${accountName(transferForm.to)}.`,
    });
    setTransferOpen(false);
  };

  const accountOptions = accounts.map((a) => ({ label: a.name, value: a.id }));
  const familyAccountOptions = accounts.filter((a) => a.kind !== 'kid').map((a) => ({ label: a.name, value: a.id }));

  return (
    <div>
      <div className="page-head">
        <div className="page-head__text">
          <h1 className="page-title">Accounts</h1>
          <p className="page-subtitle">Every account, and everything that moved through them.</p>
        </div>
        <Button
          variant="secondary"
          icon={<ArrowLeftRight size={18} strokeWidth={STROKE} aria-hidden="true" />}
          onClick={openTransfer}
          disabled={accounts.filter((a) => a.kind !== 'kid').length < 2}
        >
          Transfer
        </Button>
        <Button icon={<Plus size={18} strokeWidth={STROKE} aria-hidden="true" />} onClick={openNewTx}>
          Record money
        </Button>
      </div>

      <div className="account-grid">
        {accounts.map((a) => (
          <Card key={a.id} className="account-card">
            <div className="card-head">
              <Badge tone={a.kind === 'kid' ? 'kid' : a.kind === 'savings' ? 'positive' : 'neutral'}>
                {KIND_LABEL[a.kind]}
              </Badge>
              {a.kind !== 'kid' && (
                <span className="bill-row__actions">
                  <IconButton label={`Edit ${a.name}`} variant="ghost" size={30} onClick={() => openEditAccount(a)}>
                    <Pencil size={15} strokeWidth={STROKE} aria-hidden="true" />
                  </IconButton>
                  <IconButton
                    label={`Delete ${a.name}`}
                    variant="ghost"
                    size={30}
                    onClick={() => setDeletingAccount(a)}
                  >
                    <Trash2 size={15} strokeWidth={STROKE} aria-hidden="true" />
                  </IconButton>
                </span>
              )}
            </div>
            <div className="account-card__name">{a.name}</div>
            <div className="account-card__balance money">{formatMoney(a.balance)}</div>
          </Card>
        ))}

        <button type="button" className="account-add" onClick={openNewAccount}>
          <Plus size={20} strokeWidth={STROKE} aria-hidden="true" />
          Add an account
        </button>
      </div>

      <Card style={{ marginTop: 16 }} padding={0}>
        <div className="ledger__head">
          <div>
            <h2 className="section-title">Money in and out</h2>
            <div className="ledger__totals money">
              {formatSigned(monthIn)} in · {formatSigned(-monthOut)} out
            </div>
          </div>
          <MonthPicker months={availableMonths} value={viewMonth} onChange={setViewMonth} />
        </div>

        <div className="ledger__filters">
          <Tag selected={filter === 'all'} onClick={() => setFilter('all')}>
            All accounts
          </Tag>
          {accounts.map((a) => (
            <Tag key={a.id} selected={filter === a.id} onClick={() => setFilter(a.id)}>
              {a.name}
            </Tag>
          ))}
        </div>

        {monthRows.length ? (
          monthRows.map((t) => (
            <div className="activity__row ledger__row" key={t.id}>
              <span className="activity__icon">
                <ActivityGlyph name={t.icon} />
              </span>
              <span className="activity__text">
                <span className="activity__name">{t.name}</span>
                <span className="activity__meta">
                  {shortDate(t.date)} · {t.category} · {accountName(t.accountId)}
                </span>
              </span>
              <span className={cx('activity__amount', t.amount > 0 && 'activity__amount--in')}>
                {formatSigned(t.amount)}
              </span>
              <span className="bill-row__actions">
                <IconButton
                  label={`Edit ${t.name}`}
                  variant="ghost"
                  size={30}
                  disabled={Boolean(t.transferId)}
                  onClick={() => openEditTx(t)}
                >
                  <Pencil size={15} strokeWidth={STROKE} aria-hidden="true" />
                </IconButton>
                <IconButton label={`Delete ${t.name}`} variant="ghost" size={30} onClick={() => setDeletingTx(t)}>
                  <Trash2 size={15} strokeWidth={STROKE} aria-hidden="true" />
                </IconButton>
              </span>
            </div>
          ))
        ) : (
          <div className="empty-state">
            <div className="empty-state__title">Nothing in {viewMonthName}</div>
            <p className="empty-state__body">
              Record what came in and what went out, and the rest of Stashfam fills itself in.
            </p>
            <div style={{ marginTop: 18 }}>
              <Button onClick={openNewTx}>Record money</Button>
            </div>
          </div>
        )}
      </Card>

      <div className="ledger__footnote money">
        Family stash: {formatMoney(familyStash(accounts))}
      </div>

      {/* ---- Transaction dialog ------------------------------------------ */}
      <Dialog
        open={txDialog !== 'closed'}
        title={txDialog === 'new' ? 'Record money' : 'Edit entry'}
        onClose={() => setTxDialog('closed')}
        actions={
          <>
            <Button variant="secondary" onClick={() => setTxDialog('closed')}>
              Cancel
            </Button>
            <Button onClick={submitTx}>{txDialog === 'new' ? 'Record it' : 'Save changes'}</Button>
          </>
        }
      >
        <div className="form-grid">
          <div className="tabs" role="group" aria-label="Direction">
            <button
              type="button"
              className="tabs__tab"
              aria-selected={txForm.direction === 'out'}
              onClick={() => setTxForm((f) => ({ ...f, direction: 'out' }))}
            >
              Money out
            </button>
            <button
              type="button"
              className="tabs__tab"
              aria-selected={txForm.direction === 'in'}
              onClick={() => setTxForm((f) => ({ ...f, direction: 'in', category: 'Income' }))}
            >
              Money in
            </button>
          </div>
          <Input
            label="What was it for?"
            placeholder={txForm.direction === 'in' ? 'Paycheck' : 'Groceries at Costco'}
            value={txForm.name}
            onChange={(e) => {
              setTxForm((f) => ({ ...f, name: e.target.value }));
              setTxError(undefined);
            }}
          />
          <Input
            label="Amount"
            prefix="$"
            mono
            inputMode="decimal"
            placeholder="40"
            value={txForm.amount}
            onChange={(e) => {
              setTxForm((f) => ({ ...f, amount: e.target.value }));
              setTxError(undefined);
            }}
            error={txError}
          />
          <Select
            label="Category"
            options={categories}
            value={txForm.category}
            onChange={(e) => setTxForm((f) => ({ ...f, category: e.target.value }))}
          />
          <Select
            label="Account"
            options={accountOptions}
            value={txForm.accountId}
            onChange={(e) => setTxForm((f) => ({ ...f, accountId: e.target.value }))}
          />
          <Input
            label="When"
            type="date"
            value={txForm.date}
            onChange={(e) => setTxForm((f) => ({ ...f, date: e.target.value }))}
          />
        </div>
      </Dialog>

      <Dialog
        open={deletingTx !== null}
        title="Delete this entry?"
        onClose={() => setDeletingTx(null)}
        actions={
          <>
            <Button variant="secondary" onClick={() => setDeletingTx(null)}>
              Keep it
            </Button>
            <Button variant="danger" onClick={confirmDeleteTx}>
              Delete
            </Button>
          </>
        }
      >
        {deletingTx &&
          `${deletingTx.name} for ${formatMoneyShort(Math.abs(deletingTx.amount))} comes off the books and ${accountName(deletingTx.accountId)} goes back to what it was.${deletingTx.transferId ? ' Both halves of the transfer go together.' : ''}`}
      </Dialog>

      {/* ---- Account dialog ---------------------------------------------- */}
      <Dialog
        open={accountDialog !== 'closed'}
        title={accountDialog === 'new' ? 'Add an account' : 'Edit account'}
        onClose={() => setAccountDialog('closed')}
        actions={
          <>
            <Button variant="secondary" onClick={() => setAccountDialog('closed')}>
              Cancel
            </Button>
            <Button onClick={submitAccount}>{accountDialog === 'new' ? 'Add it' : 'Save changes'}</Button>
          </>
        }
      >
        <div className="form-grid">
          <Input
            label="Account name"
            placeholder="Family savings"
            value={accountForm.name}
            onChange={(e) => {
              setAccountForm((f) => ({ ...f, name: e.target.value }));
              setAccountError(undefined);
            }}
          />
          <Select
            label="What kind?"
            options={[
              { label: 'Checking — day to day', value: 'checking' },
              { label: 'Savings — money you keep', value: 'savings' },
            ]}
            value={accountForm.kind}
            onChange={(e) => setAccountForm((f) => ({ ...f, kind: e.target.value as 'checking' | 'savings' }))}
          />
          <Input
            label="What's in it right now"
            prefix="$"
            mono
            inputMode="decimal"
            placeholder="0"
            value={accountForm.balance}
            onChange={(e) => {
              setAccountForm((f) => ({ ...f, balance: e.target.value }));
              setAccountError(undefined);
            }}
            error={accountError}
            hint={accountError ? undefined : 'Enter the balance your bank shows.'}
          />
        </div>
      </Dialog>

      <Dialog
        open={deletingAccount !== null}
        title={deletingAccount ? `Delete ${deletingAccount.name}?` : 'Delete account'}
        onClose={() => setDeletingAccount(null)}
        actions={
          <>
            <Button variant="secondary" onClick={() => setDeletingAccount(null)}>
              Keep it
            </Button>
            <Button variant="danger" onClick={confirmDeleteAccount}>
              Delete account
            </Button>
          </>
        }
      >
        Every entry on this account goes with it, and your family stash drops by its balance. There's no
        undo.
      </Dialog>

      {/* ---- Transfer dialog --------------------------------------------- */}
      <Dialog
        open={transferOpen}
        title="Move money between accounts"
        onClose={() => setTransferOpen(false)}
        actions={
          <>
            <Button variant="secondary" onClick={() => setTransferOpen(false)}>
              Cancel
            </Button>
            <Button onClick={submitTransfer}>Move it</Button>
          </>
        }
      >
        <div className="form-grid">
          <p>Your family stash stays the same — the money just changes seats.</p>
          <Select
            label="From"
            options={familyAccountOptions}
            value={transferForm.from}
            onChange={(e) => setTransferForm((f) => ({ ...f, from: e.target.value }))}
          />
          <Select
            label="To"
            options={familyAccountOptions}
            value={transferForm.to}
            onChange={(e) => setTransferForm((f) => ({ ...f, to: e.target.value }))}
          />
          <Input
            label="Amount"
            prefix="$"
            mono
            inputMode="decimal"
            placeholder="500"
            value={transferForm.amount}
            onChange={(e) => {
              setTransferForm((f) => ({ ...f, amount: e.target.value }));
              setTransferError(undefined);
            }}
            error={transferError}
          />
        </div>
      </Dialog>
    </div>
  );
}

function emptyTx(accounts: Account[], month?: string): TxForm {
  const today = new Date().toISOString().slice(0, 10);
  const date = month && !today.startsWith(month) ? `${month}-01` : today;
  return {
    date,
    name: '',
    category: 'Groceries',
    amount: '',
    accountId: accounts.find((a) => a.kind === 'checking')?.id ?? accounts[0]?.id ?? '',
    direction: 'out',
  };
}
