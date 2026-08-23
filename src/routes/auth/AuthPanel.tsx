import { Link } from 'react-router-dom';
import { GoalMeter } from '../../components';

/** Shared deep-green brand panel beside the auth forms. */
export function AuthPanel({ headline, blurb }: { headline: string; blurb: string }) {
  return (
    <aside className="auth__panel">
      <Link to="/" className="auth__wordmark">
        stashfam
      </Link>

      <div className="auth__panel-body">
        <div className="eyebrow eyebrow--on-brand">Family money, together</div>
        <h1 className="auth__headline">{headline}</h1>
        <p className="auth__blurb">{blurb}</p>

        <div className="auth__mock">
          <GoalMeter onDark label="Summer vacation" tone="accent" current={1240} target={2000} />
          <GoalMeter onDark label="New bike" owner="Maya" tone="kid" current={90} target={150} />
        </div>
      </div>

      <div className="auth__panel-foot">
        Demo build — everything you do here is stored in your browser only.
      </div>
    </aside>
  );
}
