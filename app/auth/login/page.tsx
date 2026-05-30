"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const supabase = createClient();

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) { setError(error.message); setLoading(false); return; }
    router.push("/dashboard");
  }

  async function handleGoogle() {
    setGoogleLoading(true);
    setError("");
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${location.origin}/auth/callback` },
    });
    if (error) { setError(error.message); setGoogleLoading(false); }
  }

  return (
    <div style={styles.page}>
      <div style={styles.left}>
        <div style={styles.brand}>
          <div style={styles.dot} />
          <span style={styles.brandName}>BuildAI</span>
        </div>
        <div style={styles.tagline}>
          <h1 style={styles.headline}>Build apps.<br />Ship faster.<br />No code.</h1>
          <p style={styles.sub}>Join thousands of builders turning ideas into live products — powered by AI.</p>
        </div>
        <div style={styles.dots}>
          {[...Array(12)].map((_, i) => (
            <div key={i} style={{ ...styles.gridDot, opacity: Math.random() * 0.4 + 0.1 }} />
          ))}
        </div>
      </div>

      <div style={styles.right}>
        <div style={styles.card}>
          <h2 style={styles.cardTitle}>Welcome back</h2>
          <p style={styles.cardSub}>Sign in to your account</p>

          {error && <div style={styles.errorBox}>{error}</div>}

          {/* Google OAuth */}
          <button onClick={handleGoogle} disabled={googleLoading} style={styles.googleBtn}>
            {googleLoading ? (
              <span style={styles.spinner} />
            ) : (
              <svg width="18" height="18" viewBox="0 0 18 18">
                <path fill="#4285F4" d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.875 2.684-6.615z"/>
                <path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.258c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z"/>
                <path fill="#FBBC05" d="M3.964 10.707A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.707V4.961H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.039l3.007-2.332z"/>
                <path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.961L3.964 6.293C4.672 4.166 6.656 3.58 9 3.58z"/>
              </svg>
            )}
            <span>{googleLoading ? "Connecting…" : "Continue with Google"}</span>
          </button>

          <div style={styles.divider}>
            <div style={styles.dividerLine} />
            <span style={styles.dividerText}>or</span>
            <div style={styles.dividerLine} />
          </div>

          <form onSubmit={handleLogin} style={styles.form}>
            <div style={styles.field}>
              <label style={styles.label}>Email</label>
              <input
                type="email" value={email} onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com" required style={styles.input}
                onFocus={e => e.target.style.borderColor = "#534AB7"}
                onBlur={e => e.target.style.borderColor = "#262626"}
              />
            </div>
            <div style={styles.field}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <label style={styles.label}>Password</label>
                <Link href="/auth/reset-password" style={styles.forgotLink}>Forgot password?</Link>
              </div>
              <input
                type="password" value={password} onChange={e => setPassword(e.target.value)}
                placeholder="••••••••" required style={styles.input}
                onFocus={e => e.target.style.borderColor = "#534AB7"}
                onBlur={e => e.target.style.borderColor = "#262626"}
              />
            </div>
            <button type="submit" disabled={loading} style={styles.submitBtn}>
              {loading ? <span style={styles.spinner} /> : "Sign in"}
            </button>
          </form>

          <p style={styles.switchText}>
            Don't have an account?{" "}
            <Link href="/auth/signup" style={styles.switchLink}>Sign up free</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: { display: "flex", minHeight: "100vh", backgroundColor: "#0a0a0a" },
  left: {
    flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between",
    padding: "40px 48px", backgroundColor: "#0a0a0a",
    borderRight: "0.5px solid #1a1a1a", position: "relative", overflow: "hidden",
  },
  brand: { display: "flex", alignItems: "center", gap: 8 },
  dot: { width: 8, height: 8, borderRadius: "50%", backgroundColor: "#7F77DD" },
  brandName: { fontSize: 16, fontWeight: 500, color: "#fff", fontFamily: "system-ui" },
  tagline: { flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" },
  headline: { fontSize: 52, fontWeight: 700, color: "#fff", lineHeight: 1.1, marginBottom: 16, fontFamily: "system-ui" },
  sub: { fontSize: 16, color: "#737373", lineHeight: 1.6, maxWidth: 340, fontFamily: "system-ui" },
  dots: { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 24, width: 160 },
  gridDot: { width: 4, height: 4, borderRadius: "50%", backgroundColor: "#534AB7" },
  right: {
    width: 480, display: "flex", alignItems: "center", justifyContent: "center",
    padding: "40px 48px", backgroundColor: "#050505",
  },
  card: { width: "100%", maxWidth: 360 },
  cardTitle: { fontSize: 24, fontWeight: 600, color: "#fff", marginBottom: 6, fontFamily: "system-ui" },
  cardSub: { fontSize: 14, color: "#737373", marginBottom: 28, fontFamily: "system-ui" },
  errorBox: {
    background: "#1a0a0a", border: "0.5px solid #7f1d1d", borderRadius: 8,
    padding: "10px 14px", fontSize: 13, color: "#f87171", marginBottom: 16, fontFamily: "system-ui",
  },
  googleBtn: {
    width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
    padding: "10px 16px", borderRadius: 10, border: "0.5px solid #262626",
    background: "#111", color: "#e5e5e5", fontSize: 14, cursor: "pointer",
    fontFamily: "system-ui", transition: "background 0.15s", marginBottom: 20,
  },
  divider: { display: "flex", alignItems: "center", gap: 12, marginBottom: 20 },
  dividerLine: { flex: 1, height: "0.5px", background: "#262626" },
  dividerText: { fontSize: 12, color: "#525252", fontFamily: "system-ui" },
  form: { display: "flex", flexDirection: "column", gap: 16 },
  field: { display: "flex", flexDirection: "column", gap: 6 },
  label: { fontSize: 13, color: "#a3a3a3", fontFamily: "system-ui" },
  input: {
    padding: "10px 12px", borderRadius: 8, border: "0.5px solid #262626",
    background: "#111", color: "#fff", fontSize: 14, fontFamily: "system-ui",
    outline: "none", transition: "border-color 0.15s",
  },
  forgotLink: { fontSize: 12, color: "#534AB7", textDecoration: "none", fontFamily: "system-ui" },
  submitBtn: {
    padding: "11px 16px", borderRadius: 10, border: "none",
    background: "#534AB7", color: "#fff", fontSize: 14, fontWeight: 500,
    cursor: "pointer", fontFamily: "system-ui", marginTop: 4,
    display: "flex", alignItems: "center", justifyContent: "center",
  },
  spinner: {
    width: 16, height: 16, border: "2px solid rgba(255,255,255,0.3)",
    borderTopColor: "#fff", borderRadius: "50%",
    animation: "spin 0.7s linear infinite", display: "inline-block",
  },
  switchText: { textAlign: "center", fontSize: 13, color: "#525252", marginTop: 20, fontFamily: "system-ui" },
  switchLink: { color: "#7F77DD", textDecoration: "none" },
};
