"use client";

import ErrorBanner from "./ErrorBanner";

export default function ServerErrorClient({
  title = "Something went wrong",
  message,
  onRetry,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="max-w-3xl">
      <ErrorBanner
        title={title}
        message={message}
        tone="error"
        onRetry={onRetry}
      />
    </div>
  );
}
