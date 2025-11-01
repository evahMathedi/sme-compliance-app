"use client";

import { useEffect, useState } from "react";

interface RolePermRow {
  permission: string;
  role: string;
}

export default function PermissionEditorPage() {
  const [rows, setRows] = useState<RolePermRow[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    const res = await fetch("/api/admin/permissions");
    const data = await res.json();
    setRows(data);
    setLoading(false);
  }

  async function toggle(role: string, permission: string, grant: boolean) {
    await fetch("/api/admin/permissions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role, permission, grant }),
    });
    load(); // refresh
  }

  useEffect(() => {
    load();
  }, []);

  if (loading) return <p>Loading permissions...</p>;

  const allPermissions = [...new Set(rows.map((r) => r.permission))];
  const allRoles = [...new Set(rows.map((r) => r.role))];

  return (
    <div className="p-4">
      <h2 className="text-lg font-semibold mb-4">Role Permissions</h2>
      <table className="min-w-full border">
        <thead>
          <tr className="bg-gray-100">
            <th className="p-2 border">Permission</th>
            {allRoles.map((role) => (
              <th key={role} className="p-2 border text-center capitalize">
                {role}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {allPermissions.map((perm) => (
            <tr key={perm}>
              <td className="border p-2 font-mono">{perm}</td>
              {allRoles.map((role) => {
                const has = rows.some(
                  (r) => r.permission === perm && r.role === role
                );
                return (
                  <td key={role} className="border text-center">
                    <input
                      type="checkbox"
                      checked={has}
                      onChange={(e) =>
                        toggle(role, perm, e.currentTarget.checked)
                      }
                    />
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
