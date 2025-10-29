import { useRouter } from "next/navigation";

export default function LandingPage() {
  const router = useRouter();
  return (
    <div className="flex flex-col items-center justify-center h-screen bg-slate-50">
      <h1 className="text-3xl font-bold text-slate-800">SME Compliance Hub</h1>
      <p className="text-slate-600 mt-2">
        Latest compliance insights, news, and tools for small enterprises.
      </p>
      <button
        onClick={() => router.push("/login")}
        className="mt-6 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition"
      >
        Login
      </button>
    </div>
  );
}
