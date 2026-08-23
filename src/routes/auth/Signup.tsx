import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, Card, Input } from '../../components';
import { useStashfam } from '../../state/StashfamProvider';
import { AuthPanel } from './AuthPanel';

export function Signup() {
  const { signup } = useStashfam();
  const navigate = useNavigate();

  const [familyName, setFamilyName] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | undefined>();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setError('Tell us your first name.');
    if (!email.trim()) return setError('Enter an email address.');
    if (password.length < 6) return setError('Use at least 6 characters for your password.');

    const result = signup({ familyName, name, email, password });
    if (!result.ok) return setError(result.error);
    navigate('/app');
  };

  return (
    <div className="auth">
      <AuthPanel
        headline="Money's better as a team sport."
        blurb="Start your fam in a minute. Add your crew, name a goal, and we'll hand you your first move."
      />

      <div className="auth__form-side">
        <Card className="auth__card" padding={32}>
          <h2 className="auth__title">Start your fam</h2>
          <p className="auth__sub">You'll be the first parent on the account. Invite the rest after.</p>

          <form className="auth__form" onSubmit={submit} noValidate>
            <Input
              label="Family name"
              placeholder="Rivera"
              value={familyName}
              onChange={(e) => setFamilyName(e.target.value)}
              hint="We'll use this in your greeting — “Good morning, Riveras”."
            />
            <Input
              label="Your first name"
              placeholder="Sam"
              autoComplete="given-name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError(undefined);
              }}
            />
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
              autoComplete="new-password"
              placeholder="At least 6 characters"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError(undefined);
              }}
              error={error}
            />
            <Button type="submit" block>
              Create your account
            </Button>
          </form>

          <p className="auth__alt">
            Already have an account? <Link to="/login">Log in</Link>
          </p>
        </Card>
      </div>
    </div>
  );
}
