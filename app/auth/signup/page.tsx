"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 8) { setError("Password must be at least 8 characters"); return; }
    setLoading(true);
    setError("");
    const { error } = await supabase.auth.signUp({
      email, password,
      options: { data: { full_name: fullName }, emailRedirectTo: `${location.origin}/auth/callback` },
    });
    if (error) { setError(error.message); setLoading(false); return; }
    setSuccess(true);
    setLoading(false);
  }

  async function handleGoogle() {
    setGoogleLoading(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${location.origin}/auth/callback` },
    });
    if (error) { setError(error.message); setGoogleLoading(false); }
  }

  if (success) {
    return (
      <div style={{ ...styles.page, alignItems: "center", justifyContent: "center" }}>
        <div style={styles.successCard}>
          <div style={styles.successIcon}>✉️</div>
          <h2 style={styles.cardTitle}>Check your email</h2>
          <p style={{ fontSize: 14, color: "#737373", lineHeight: 1.6, textAlign: "center", fontFamily: "system-ui" }}>
            We sent a confirmation link to <strong style={{ color: "#e5e5e5" }}>{email}</strong>.<br />
            Click it to activate your account.
          </p>
          <Link href="/auth/login" style={styles.backLink}>Back to sign in</Link>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <div style={styles.left}>
        <div style={styles.brand}>
          <div style={styles.dot} />
          <span style={styles.brandName}>BuildAI</span>
        </div>
        <div style={styles.tagline}>
          <h1 style={styles.headline}>Your app idea<br />deserves to<br />exist.</h1>
          <p style={styles.sub}>Start building in seconds. No credit card. No engineers. Just AI and your vision.</p>
          <div style={styles.featureList}>
            {["AI builds components from your description", "Deploy to a live URL in one click", "Real-time collaboration with your team"].map(f => (
              <div key={f} style={styles.featureItem}>
                <div style={styles.checkDot} />
                <span style={{ fontSize: 13, color: "#a3a3a3", fontFamily: "system-ui" }}>{f}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={styles.right}>
        <div style={styles.card}>
          <h2 style={styles.cardTitle}>Create your account</h2>
          <p style={styles.cardSub}>Free forever. No credit card required.</p>

          {error && <div style={styles.errorBox}>{error}</div>}

          <button onClick={handleGoogle} disabled={googleLoading} style={styles.googleBtn}>
            {googleLoading ? <span style={styles.spinner} /> : (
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

          <form onSubmit={handleSignup} style={styles.form}>
            <div style={styles.field}>
              <label style={styles.label}>Full name</label>
              <input type="text" value={fullName} onChange={e => setFullName(e.target.value)}
                placeholder="Mohammad Al-..." required style={styles.input}
                onFocus={e => e.target.style.borderColor = "#534AB7"}
                onBlur={e => e.target.style.borderColor = "#262626"} />
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Email</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com" required style={styles.input}
                onFocus={e => e.target.style.borderColor = "#534AB7"}
                onBlur={e => e.target.style.borderColor = "#262626"} />
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Password</label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)}
                placeholder="Min. 8 characters" required style={styles.input}
                onFocus={e => e.target.style.borderColor = "#534AB7"}
                onBlur={e => e.target.style.borderColor = "#262626"} />
            </div>
            <button type="submit" disabled={loading} style={styles.submitBtn}>
              {loading ? <span style={styles.spinner} /> : "Create account →"}
            </button>
          </form>

          <p style={{ fontSize: 11, color: "#404040", textAlign: "center", marginTop: 16, lineHeight: 1.5, fontFamily: "system-ui" }}>
            By signing up you agree to our{" "}
            <Link href="#" style={{ color: "#534AB7", textDecoration: "none" }}>Terms</Link> and{" "}
            <Link href="#" style={{ color: "#534AB7", textDecoration: "none" }}>Privacy Policy</Link>
          </p>

          <p style={styles.switchText}>
            Already have an account?{" "}
            <Link href="/auth/login" style={styles.switchLink}>Sign in</Link>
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
    padding: "40px 48px", borderRight: "0.5px solid #1a1a1a",
  },
  brand: { display: "flex", alignItems: "center", gap: 8 },
  dot: { width: 8, height: 8, borderRadius: "50%", backgroundColor: "#7F77DD" },
  brandName: { fontSize: 16, fontWeight: 500, color: "#fff", fontFamily: "system-ui" },
  tagline: { flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" },
  headline: { fontSize: 48, fontWeight: 700, color: "#fff", lineHeight: 1.15, marginBottom: 16, fontFamily: "system-ui" },
  sub: { fontSize: 15, color: "#737373", lineHeight: 1.6, maxWidth: 340, marginBottom: 28, fontFamily: "system-ui" },
  featureList: { display: "flex", flexDirection: "column", gap: 10 },
  featureItem: { display: "flex", alignItems: "center", gap: 10 },
  checkDot: { width: 6, height: 6, borderRadius: "50%", backgroundColor: "#5DCAA5", flexShrink: 0 },
  right: {
    width: 480, display: "flex", alignItems: "center", justifyContent: "center",
    padding: "40px 48px", backgroundColor: "#050505",
  },
  card: { width: "100%", maxWidth: 360 },
  cardTitle: { fontSize: 24, fontWeight: 600, color: "#fff", marginBottom: 6, fontFamily: "system-ui" },
  cardSub: { fontSize: 14, color: "#737373", marginBottom: 28, fontFamily: "system-ui" },
  successCard: {
    display: "flex", flexDirection: "column", alignItems: "center", gap: 16,
    background: "#111", border: "0.5px solid #262626", borderRadius: 16,
    padding: "40px 48px", maxWidth: 400, width: "100%",
  },
  successIcon: { fontSize: 40 },
  backLink: {
    marginTop: 8, padding: "10px 24px", borderRadius: 10,
    background: "#534AB7", color: "#fff", fontSize: 14, textDecoration: "none", fontFamily: "system-ui",
  },
  errorBox: {
    background: "#1a0a0a", border: "0.5px solid #7f1d1d", borderRadius: 8,
    padding: "10px 14px", fontSize: 13, color: "#f87171", marginBottom: 16, fontFamily: "system-ui",
  },
  googleBtn: {
    width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
    padding: "10px 16px", borderRadius: 10, border: "0.5px solid #262626",
    background: "#111", color: "#e5e5e5", fontSize: 14, cursor: "pointer",
    fontFamily: "system-ui", marginBottom: 20,
  },
  divider: { display: "flex", alignItems: "center", gap: 12, marginBottom: 20 },
  dividerLine: { flex: 1, height: "0.5px", background: "#262626" },
  dividerText: { fontSize: 12, color: "#525252", fontFamily: "system-ui" },
  form: { display: "flex", flexDirection: "column", gap: 14 },
  field: { display: "flex", flexDirection: "column", gap: 6 },
  label: { fontSize: 13, color: "#a3a3a3", fontFamily: "system-ui" },
  input: {
    padding: "10px 12px", borderRadius: 8, border: "0.5px solid #262626",
    background: "#111", color: "#fff", fontSize: 14, fontFamily: "system-ui",
    outline: "none", transition: "border-color 0.15s",
  },
  submitBtn: {
    padding: "11px 16px", borderRadius: 10, border: "none",
    background: "#534AB7", color: "#fff", fontSize: 14, fontWeight: 500,
    cursor: "pointer", fontFamily: "system-ui", marginTop: 4,
    display: "flex", alignItems: "center", justifyContent: "center",
  },
  spinner: {
    width: 16, height: 16, border: "2px solid rgba(255,255,255,0.3)",
    borderTopColor: "#fff", borderRadius: "50%", display: "inline-block",
  },
  switchText: { textAlign: "center", fontSize: 13, color: "#525252", marginTop: 20, fontFamily: "system-ui" },
  switchLink: { color: "#7F77DD", textDecoration: "none" },
};
