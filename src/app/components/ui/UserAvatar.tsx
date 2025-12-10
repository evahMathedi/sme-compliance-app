import type { Profile } from "@/types/profile";

export default function UserAvatar({
  profile,
  size = "md",
}: {
  profile?: Profile;
  size?: "sm" | "md";
}) {
  const dims = size === "sm" ? "w-5 h-5 text-[9px]" : "w-8 h-8 text-xs";

  // Fallback initials
  const initials = (profile?.full_name || profile?.email || "??")
    .substring(0, 2)
    .toUpperCase();
  const name = profile?.full_name || profile?.email || "Unknown";

  return (
    <div
      className={`rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-bold border border-white shadow-sm ${dims}`}
      title={name}
    >
      {profile?.avatar_url ? (
        <img
          src={profile.avatar_url}
          alt={name}
          className="w-full h-full rounded-full object-cover"
        />
      ) : (
        <span>{initials}</span>
      )}
    </div>
  );
}
