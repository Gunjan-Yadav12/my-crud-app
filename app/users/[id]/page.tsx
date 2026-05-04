"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import api from "@/lib/axios";
import type { User } from "@/types/user";

export default function UserPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get<User>(`/users/${id}`).then((res) => {
      setUser(res.data);
      setFormData({ name: res.data.name, email: res.data.email });
      setLoading(false);
    });
  }, [id]);

  const handleUpdate = async () => {
    if (!user) return;
    const previous = { ...user };

    setUser({ ...user, ...formData });
    setShowForm(false);
    setSaving(true);

    try {
      await api.put(`/users/${id}`, formData);
    } catch {
      setUser(previous);
      alert("Update failed. Changes reverted.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Delete this user?")) return;
    router.push("/users");
    try {
      await api.delete(`/users/${id}`);
    } catch {
      console.error("Delete failed");
    }
  };

  if (loading) return <p>Loading...</p>;
  if (!user) return <p>User not found.</p>;

  return (
    <div>
      <button onClick={() => router.push("/users")}>← Back</button>
      <h1>{user.name}</h1>
      <p>Email: {user.email}</p>
      <p>Username: {user.username}</p>
      <p>Phone: {user.phone}</p>

      <div style={{ display: "flex", gap: "1rem", marginTop: "1rem" }}>
        <button onClick={() => setShowForm(!showForm)}>
          {showForm ? "Cancel" : "Update"}
        </button>
        <button onClick={handleDelete} style={{ color: "red" }}>
          Delete
        </button>
      </div>

      {saving && <p style={{ color: "gray" }}>Saving in background...</p>}

      {showForm && (
        <div style={{ marginTop: "1rem", padding: "1rem", border: "1px solid #ddd", borderRadius: "8px" }}>
          <h3>Edit User</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <label>
              Name
              <input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                style={{ display: "block", width: "100%", padding: "6px", marginTop: "4px" }}
              />
            </label>
            <label>
              Email
              <input
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                style={{ display: "block", width: "100%", padding: "6px", marginTop: "4px" }}
              />
            </label>
            <button onClick={handleUpdate} style={{ marginTop: "0.5rem" }}>
              Save Changes
            </button>
          </div>
        </div>
      )}
    </div>
  );
}