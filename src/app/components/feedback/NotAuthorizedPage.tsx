// src/app/not-authorized/page.tsx
"use client";

export default function NotAuthorizedPage() {
  return (
    <main className="flex flex-col items-center justify-center h-screen text-center">
      <h1 className="text-3xl font-bold text-red-600 mb-4">Access Denied</h1>
      <p className="text-gray-700">
        You don’t have permission to view this page.
      </p>
      <a href="/dashboard" className="mt-4 underline text-blue-600">
        Go back
      </a>
    </main>
  );
}
