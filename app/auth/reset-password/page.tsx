"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const supabase = createClient();

  async function handleReset(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${location.origin}/auth/callback`,
    });
    if (error) { setError(error.message); setLoading(false); return; }
    setSent(true);
    setLoading(false);
  }

  return (
    <div style={{ display: "flex", minHeight: "100vh", alignItems: "center", justifyContent: "center", background: "#0a0a0a" }}>
      <div style={{ width: "100%", maxWidth: 360, padding: "0 24px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 40 }}>
          <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#7F77DD" }} />
          <span style={{ fontSize: 16, fontWeight: 500, color: "#fff", fontFamily: "system-ui" }}>BuildAI</span>
        </div>

        {sent ? (
          <div style={{ textAlign: "center" }}>
            <p style={{ fontSize: 32 }}>📬</p>
            <h2 style={{ fontSize: 22, fontWeight: 600, color: "#fff", margin: "12px 0 8px", fontFamily: "system-ui" }}>Check your inbox</h2>
            <p style={{ fontSize: 14, color: "#737373", lineHeight: 1.6, marginBottom: 24, fontFamily: "system-ui" }}>
              We sent a password reset link to <strong style={{ color: "#e5e5e5" }}>{email}</strong>
            </p>
            <Link href="/auth/login" style={{ color: "#7F77DD", fontSize: 14, fontFamily: "system-ui" }}>Back to sign in</Link>
          </div>
        ) : (
          <>
            <h2 style={{ fontSize: 22, fontWeight: 600, color: "#fff", marginBottom: 8, fontFamily: "system-ui" }}>Reset your password</h2>
            <p style={{ fontSize: 14, color: "#737373", marginBottom: 28, fontFamily: "system-ui" }}>Enter your email and we'll send a reset link.</p>
            {error && <div style={{ background: "#1a0a0a", border: "0.5px solid #7f1d1d", borderRadius: 8, padding: "10px 14px", fontSize: 13, color: "#f87171", marginBottom: 16, fontFamily: "system-ui" }}>{error}</div>}
            <form onSubmit={handleReset} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com" required
                style={{ padding: "10px 12px", borderRadius: 8, border: "0.5px solid #262626", background: "#111", color: "#fff", fontSize: 14, fontFamily: "system-ui", outline: "none" }} />
              <button type="submit" disabled={loading}
                style={{ padding: "11px 16px", borderRadius: 10, border: "none", background: "#534AB7", color: "#fff", fontSize: 14, fontWeight: 500, cursor: "pointer", fontFamily: "system-ui" }}>
                {loading ? "Sending…" : "Send reset link"}
              </button>
            </form>
            <p style={{ textAlign: "center", fontSize: 13, color: "#525252", marginTop: 20, fontFamily: "system-ui" }}>
              <Link href="/auth/login" style={{ color: "#7F77DD", textDecoration: "none" }}>Back to sign in</Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
