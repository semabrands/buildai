import Link from "next/link";

export default function LandingPage() {
  return (
    <main style={{ display: "flex", minHeight: "100vh", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "#0a0a0a", padding: 32, textAlign: "center" }}>
      <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#7F77DD", margin: "0 auto 20px" }} />
      <h1 style={{ fontSize: 56, fontWeight: 700, color: "#fff", marginBottom: 16, lineHeight: 1.1, fontFamily: "system-ui" }}>BuildAI</h1>
      <p style={{ fontSize: 18, color: "#737373", marginBottom: 36, maxWidth: 420, lineHeight: 1.6, fontFamily: "system-ui" }}>
        Build full-stack web apps with AI. Just describe what you want.
      </p>
      <div style={{ display: "flex", gap: 12 }}>
        <Link href="/auth/signup" style={{ borderRadius: 12, background: "#534AB7", padding: "12px 24px", fontSize: 14, fontWeight: 500, color: "#fff", textDecoration: "none", fontFamily: "system-ui" }}>
          Get started free →
        </Link>
        <Link href="/auth/login" style={{ borderRadius: 12, border: "0.5px solid #262626", padding: "12px 24px", fontSize: 14, color: "#a3a3a3", textDecoration: "none", fontFamily: "system-ui" }}>
          Sign in
        </Link>
      </div>
    </main>
  );
}
