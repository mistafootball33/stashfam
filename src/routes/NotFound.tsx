import { Link } from 'react-router-dom';
import { Card } from '../components';

export function NotFound() {
  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
      }}
    >
      <Card padding={32} style={{ maxWidth: 480, textAlign: 'center' }}>
        <div className="eyebrow">Page not found</div>
        <h1 className="page-title" style={{ marginTop: 10 }}>
          Nothing lives here
        </h1>
        <p className="page-subtitle">
          The page you're after doesn't exist. Head back to the homepage or into your fam.
        </p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 20 }}>
          <Link to="/" className="btn btn--secondary btn--md">
            Homepage
          </Link>
          <Link to="/app" className="btn btn--primary btn--md">
            Go to your fam
          </Link>
        </div>
      </Card>
    </div>
  );
}
