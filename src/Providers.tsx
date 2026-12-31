'use client';
import { Component, Suspense, useEffect, useState, type ReactNode } from 'react';
import { MotionConfig } from 'framer-motion';
import { AuthProvider } from './context/AuthContext.tsx';
import { ToastProvider } from './context/ToastContext.tsx';
import { usePathname } from 'next/navigation';
import { Navbar } from './components/Navbar.tsx';
import { Footer } from './components/Footer.tsx';
import { AssistantWidget } from './components/AssistantWidget.tsx';

class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#F6F7F5] px-4 text-center">
          <h1 className="font-display text-2xl font-semibold text-[#141917]">Something went wrong</h1>
          <p className="mt-2 max-w-md text-sm text-[#5F6B66]">
            Please refresh the page to continue using CaterPro.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-5 rounded-md bg-[#0F5132] px-4 py-2 text-sm font-medium text-white"
          >
            Reload Page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function Shell({ children }: { children: ReactNode }) {
  const path = usePathname();
  if (path.startsWith('/dashboard')) return <>{children}{path.startsWith('/dashboard/customer') && <AssistantWidget />}</>;
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar /><main className="flex-1">{children}</main><Footer /><AssistantWidget />
    </div>
  );
}

export function Providers({ children }: { children: ReactNode }) {
  const [mounted, setMounted] = useState(false); // pages rely on browser APIs
  useEffect(() => setMounted(true), []);
  if (!mounted) return <p className="p-10 text-center">Loading CaterPro…</p>;
  return (
    <ErrorBoundary><MotionConfig reducedMotion="user"><Suspense><ToastProvider><AuthProvider>
      <Shell>{children}</Shell>
    </AuthProvider></ToastProvider></Suspense></MotionConfig></ErrorBoundary>
  );
}
