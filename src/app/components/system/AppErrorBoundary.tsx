"use client";

import React from "react";
import ErrorBanner from "@/app/components/ui/ErrorBanner";

type State = {
  hasError: boolean;
  error?: Error;
};

export default class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  state: State = { hasError: false };

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("💥 App ErrorBoundary caught:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-10 max-w-xl mx-auto">
          <ErrorBanner
            tone="error"
            title="Something went wrong"
            message="A critical error occurred. Please refresh the page."
            actions={[
              {
                label: "Reload app",
                onClick: () => window.location.reload(),
              },
            ]}
          />
        </div>
      );
    }

    return this.props.children;
  }
}
