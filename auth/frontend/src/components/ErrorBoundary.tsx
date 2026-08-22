import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[ErrorBoundary] Caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
          background: '#0a0a0a',
          color: '#fff',
          fontFamily: 'system-ui, sans-serif',
          padding: '2rem',
          textAlign: 'center',
        }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>⚠️</div>
          <h1 style={{ color: '#00f8b9', marginBottom: '0.5rem' }}>EUXISS SERVER</h1>
          <p style={{ color: '#999', marginBottom: '1.5rem' }}>
            خطأ في تحميل الصفحة. يُرجى تحديث الصفحة.
          </p>
          <details style={{
            background: '#111',
            border: '1px solid #333',
            borderRadius: '8px',
            padding: '1rem',
            maxWidth: '600px',
            width: '100%',
            textAlign: 'left',
          }}>
            <summary style={{ cursor: 'pointer', color: '#00f8b9' }}>تفاصيل الخطأ</summary>
            <pre style={{ color: '#ff6b6b', fontSize: '0.75rem', marginTop: '0.5rem', overflow: 'auto' }}>
              {this.state.error?.message}
              {'\n'}
              {this.state.error?.stack}
            </pre>
          </details>
          <button
            onClick={() => window.location.reload()}
            style={{
              marginTop: '1.5rem',
              padding: '0.75rem 2rem',
              background: '#00f8b9',
              color: '#000',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: '700',
              fontSize: '1rem',
            }}
          >
            تحديث الصفحة
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
