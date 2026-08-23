import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, Card, Checkbox, Input } from '../../components';
import { DEMO_LOGINS } from '../../state/seed';
import { useStashfam } from '../../state/StashfamProvider';
import { AuthPanel } from './AuthPanel';

export function Login() {
  const { login } = useStashfam();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState<string | undefined>();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Enter your email and password.');
      return;
    }
    const result = login(email, password);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    navigate('/app');
  };

  const useDemo = (demoEmail: string, demoPassword: string) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError(undefined);
  };

  return (
    <div className="auth">
      <AuthPanel
        headline="Welcome back to the fam."
        blurb="Pick up where you left off — your move for this month is waiting inside."
      />

      <div className="auth__form-side">
        <Card className="auth__card" padding={32}>
          <h2 className="auth__title">Log in</h2>
          <p className="auth__sub">One account per person. Kids get their own view.</p>

          <form className="auth__form" onSubmit={submit} noValidate>
            <Input
              label="Email"
              type="email"
              autoComplete="email"
              placeholder="you@family.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError(undefined);
              }}
            />
            <Input
              label="Password"
              type="password"
              autoComplete="current-password"
              placeholder="Your password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError(undefined);
              }}
              error={error}
            />
            <Checkbox label="Keep me signed in" checked={remember} onChange={setRemember} />
            <Button type="submit" block>
              Log in
            </Button>
          </form>

          <p className="auth__alt">
            New here? <Link to="/signup">Start your fam</Link>
          </p>

          <div className="auth__demo">
            <div className="auth__demo-title">Demo accounts — password “stashfam”</div>
            <div className="auth__demo-list">
              {DEMO_LOGINS.map((d) => (
                <button
                  key={d.email}
                  type="button"
                  className="auth__demo-row"
                  onClick={() => useDemo(d.email, d.password)}
                >
                  <span className="auth__demo-who">{d.who}</span>
                  <code>{d.email}</code>
                </button>
              ))}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
