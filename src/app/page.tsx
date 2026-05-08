import Link from "next/link";
import SurveyForm from "@/components/SurveyForm";

export default function HomePage() {
  return (
    <main style={{ margin: "0 auto", maxWidth: 680, padding: "20px 16px 80px" }}>

      {/* ── Header ── */}
      <header style={{ marginBottom: 24 }}>
        {/* Top bar */}
        <div style={{
          display: "flex", alignItems: "center",
          justifyContent: "space-between", marginBottom: 18
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{
              width: 40, height: 40, borderRadius: 12,
              background: "linear-gradient(135deg, #065f46, #059669)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 20, flexShrink: 0,
              boxShadow: "0 4px 14px rgba(5,150,105,0.3)"
            }}>
              🕌
            </div>
            <div>
              <p style={{ margin: 0, fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1.2, color: "#94a3b8" }}>
                Rohis · Pengembangan Diri
              </p>
              <p style={{ margin: 0, fontSize: 14, fontWeight: 800, color: "#059669" }}>
                Survei Karakteristik Kepemimpinan
              </p>
            </div>
          </div>

          <Link
            href="/dashboard"
            style={{
              display: "flex", alignItems: "center", gap: 6,
              borderRadius: 10,
              border: "1.5px solid #d1fae5",
              backgroundColor: "#fff",
              color: "#059669",
              fontWeight: 700,
              fontSize: 13,
              textDecoration: "none",
              padding: "8px 14px",
              boxShadow: "0 2px 8px rgba(5,150,105,0.1)",
              transition: "all 0.2s ease"
            }}
          >
            <span>📊</span>
            <span>Dashboard Mentor</span>
          </Link>
        </div>

        {/* Hero banner */}
        <div style={{
          borderRadius: 22,
          background: "linear-gradient(135deg, #064e3b 0%, #059669 55%, #10b981 100%)",
          backgroundSize: "200% 200%",
          padding: "32px 28px 28px",
          color: "#fff",
          position: "relative",
          overflow: "hidden",
          boxShadow: "0 12px 40px rgba(5,150,105,0.25)"
        }}>
          {/* Decorative orbs */}
          <div style={{
            position: "absolute", top: -50, right: -50,
            width: 200, height: 200, borderRadius: "50%",
            background: "rgba(255,255,255,0.07)",
            animation: "float 6s ease-in-out infinite"
          }} />
          <div style={{
            position: "absolute", bottom: -30, left: -20,
            width: 130, height: 130, borderRadius: "50%",
            background: "rgba(255,255,255,0.05)",
            animation: "float 8s ease-in-out infinite reverse"
          }} />
          <div style={{
            position: "absolute", top: "40%", right: "15%",
            width: 60, height: 60, borderRadius: "50%",
            background: "rgba(255,255,255,0.04)",
            animation: "float 4s ease-in-out infinite"
          }} />

          <div style={{ position: "relative", zIndex: 1 }}>
            <div style={{
              display: "inline-flex", alignItems: "center", gap: 6,
              background: "rgba(255,255,255,0.15)",
              backdropFilter: "blur(8px)",
              borderRadius: 999, padding: "4px 12px",
              marginBottom: 14
            }}>
              <span style={{ fontSize: 9, fontWeight: 800, textTransform: "uppercase", letterSpacing: 1.5, color: "rgba(255,255,255,0.85)" }}>
                ✦ Penilaian Diri
              </span>
            </div>

            <h1 style={{
              margin: "0 0 12px",
              fontSize: "clamp(22px, 5vw, 32px)",
              fontWeight: 900, lineHeight: 1.2, color: "#fff"
            }}>
              Ukur Potensi Kepemimpinanmu ✨
            </h1>

            <p style={{ margin: 0, fontSize: 14, opacity: 0.88, lineHeight: 1.7, color: "rgba(255,255,255,0.9)" }}>
              Isi survei ini untuk mengenal lebih dalam karakteristik kepemimpinan dalam dirimu.
              <br />
              <span style={{ opacity: 0.75 }}>24 pernyataan · sekitar 3 menit · hasil langsung</span>
            </p>
          </div>
        </div>
      </header>

      <SurveyForm />
    </main>
  );
}
