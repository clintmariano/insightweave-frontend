import { Component, ReactNode } from 'react';


export class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    return this.state.hasError ? (
      <div className="card text-red-600">Something went wrong.</div>
    ) : (
      this.props.children
    );
  }
}