import React from 'react';

/**
 * ErrorBoundary — catches render errors in child components and
 * displays a fallback UI. Used during Phase 3 development to surface
 * the actual error message instead of React's generic stack trace.
 */
export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, info: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    this.setState({ info });
    console.error('[ErrorBoundary]', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          background: '#FF3D5A11', border: '1px solid #FF3D5A55',
          borderRadius: 9, padding: 14, margin: '12px 0',
          fontFamily: "'Inter', sans-serif",
        }}>
          <div style={{ fontSize: 10, color: '#FF3D5A', fontWeight: 800, letterSpacing: 1.5, marginBottom: 8 }}>
            ⚠ RENDER ERROR
          </div>
          <div style={{ fontSize: 11, color: '#C8DCFF', lineHeight: 1.6, marginBottom: 8 }}>
            {String(this.state.error?.message || this.state.error)}
          </div>
          <pre style={{
            fontSize: 9, color: '#3E5A78', whiteSpace: 'pre-wrap',
            fontFamily: "'JetBrains Mono', monospace", maxHeight: 200, overflow: 'auto',
          }}>
            {this.state.error?.stack || ''}
          </pre>
        </div>
      );
    }
    return this.props.children;
  }
}
