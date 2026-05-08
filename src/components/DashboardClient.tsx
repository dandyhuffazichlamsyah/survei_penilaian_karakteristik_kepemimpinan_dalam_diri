"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArcElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  RadialLinearScale,
  Tooltip
} from "chart.js";
import { Doughnut, Radar } from "react-chartjs-2";
import Link from "next/link";

ChartJS.register(
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
  ArcElement,
  CategoryScale,
  LinearScale
);

type Row = { timestamp: string; nama: string; kelas: string; total: number; category: string };
type DashboardResponse = {
  totalRespondents: number;
  radarAverage: Record<string, number>;
  distribution: Record<string, number>;
  rows: Row[];
};

const CATEGORY_COLOR: Record<string, string> = {
  "Strong Visionary Leader": "#059669",
  "Reliable Manager": "#0369a1",
  "Potential Leader": "#065f46",
  "Supporting Member": "#92400e"
};
const CATEGORY_BG: Record<string, string> = {
  "Strong Visionary Leader": "#ecfdf5",
  "Reliable Manager": "#e0f2fe",
  "Potential Leader": "#d1fae5",
  "Supporting Member": "#fef3c7"
};

const CHART_COLORS = ["#059669", "#0369a1", "#10b981", "#f59e0b"];

function StatCard({ label, value, icon, accent }: { label: string; value: string | number; icon: string; accent?: string }) {
  return (
    <div style={{
      background: "#fff",
      borderRadius: 16,
      border: "1px solid #e5e7eb",
      padding: "20px 22px",
      boxShadow: "0 1px 4px rgba(0,0,0,0.06)"
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
        <span style={{
          fontSize: 18,
          width: 36, height: 36,
          background: accent ? `${accent}18` : "#f3f4f6",
          borderRadius: 8,
          display: "flex", alignItems: "center", justifyContent: "center"
        }}>{icon}</span>
        <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: "#9ca3af", textTransform: "uppercase", letterSpacing: 0.5 }}>
          {label}
        </p>
      </div>
      <p style={{ margin: 0, fontSize: 28, fontWeight: 900, color: accent ?? "#111827" }}>{value}</p>
    </div>
  );
}

export default function DashboardClient() {
  const [mentorKey, setMentorKey] = useState("");
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Auto-login: coba pakai kunci yang tersimpan di localStorage
  useEffect(() => {
    const saved = localStorage.getItem("mentor_key");
    if (saved) {
      setMentorKey(saved);
      void load(saved);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const load = async (key: string) => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/dashboard", { headers: { "x-mentor-key": key } });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message ?? "Akses ditolak. Periksa kunci mentor.");
      // Simpan kunci ke localStorage supaya tidak perlu input ulang
      localStorage.setItem("mentor_key", key);
      setData(json);
      setIsUnlocked(true);
    } catch (err) {
      // Kalau kunci salah, hapus yang tersimpan
      localStorage.removeItem("mentor_key");
      setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
    } finally {
      setLoading(false);
    }
  };

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mentorKey.trim()) return;
    void load(mentorKey.trim());
  };

  const handleLogout = () => {
    localStorage.removeItem("mentor_key");
    setIsUnlocked(false);
    setData(null);
    setMentorKey("");
    setError("");
  };

  const radarData = useMemo(() => {
    if (!data) return null;
    const labels = Object.keys(data.radarAverage);
    return {
      labels,
      datasets: [{
        label: "Rata-rata skor",
        data: labels.map((l) => data.radarAverage[l]),
        backgroundColor: "rgba(16, 185, 129, 0.15)",
        borderColor: "#10b981",
        borderWidth: 2,
        pointBackgroundColor: "#059669",
        pointRadius: 4
      }]
    };
  }, [data]);

  const distData = useMemo(() => {
    if (!data) return null;
    const labels = Object.keys(data.distribution);
    return {
      labels,
      datasets: [{
        data: labels.map((l) => data.distribution[l]),
        backgroundColor: CHART_COLORS,
        borderWidth: 0,
        hoverOffset: 6
      }]
    };
  }, [data]);

  /* ── Lock screen ── */
  if (!isUnlocked) {
    return (
      <div style={{ minHeight: "80vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
        <div style={{ width: "100%", maxWidth: 420 }}>
          <div style={{
            background: "#fff",
            borderRadius: 20,
            border: "1px solid #e5e7eb",
            padding: "32px 28px",
            boxShadow: "0 4px 24px rgba(5,150,105,0.08)"
          }}>
            {/* Icon */}
            <div style={{
              width: 56, height: 56, borderRadius: 14,
              background: "linear-gradient(135deg, #065f46, #059669)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 24, marginBottom: 20
            }}>
              🔐
            </div>

            <h1 style={{ margin: "0 0 6px", fontSize: 22, fontWeight: 900, color: "#111827" }}>
              Dashboard Mentor
            </h1>
            <p style={{ margin: "0 0 24px", fontSize: 14, color: "#6b7280", lineHeight: 1.6 }}>
              Masukkan kunci akses mentor untuk melihat rekap nilai dan analisis responden.
            </p>

            <form onSubmit={handleUnlock} style={{ display: "grid", gap: 12 }}>
              <div>
                <label style={{ display: "block", marginBottom: 6, fontSize: 13, fontWeight: 600, color: "#374151" }}>
                  Kunci Akses Mentor
                </label>
                <input
                  type="password"
                  value={mentorKey}
                  onChange={(e) => setMentorKey(e.target.value)}
                  placeholder="Masukkan kunci akses"
                  className="form-input"
                  autoFocus
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                style={{
                  borderRadius: 12, border: "none",
                  background: "linear-gradient(135deg, #059669, #10b981)",
                  color: "#fff", fontWeight: 700, fontSize: 15,
                  padding: "13px 20px",
                  boxShadow: "0 4px 14px rgba(5,150,105,0.25)"
                }}
              >
                {loading ? "Memuat..." : "Buka Dashboard →"}
              </button>
            </form>

            {error && (
              <div style={{
                marginTop: 14,
                borderRadius: 10,
                background: "#fef2f2",
                border: "1px solid #fecaca",
                padding: "10px 14px",
                fontSize: 13,
                fontWeight: 600,
                color: "#dc2626"
              }}>
                ⚠️ {error}
              </div>
            )}

            <div style={{ marginTop: 20, paddingTop: 20, borderTop: "1px solid #f3f4f6", textAlign: "center" }}>
              <Link href="/" style={{ fontSize: 14, color: "#059669", textDecoration: "none", fontWeight: 600 }}>
                ← Kembali ke Form Survei
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ── Loading ── */
  if (loading) {
    return (
      <div style={{ minHeight: "60vh", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 12 }}>
        <div style={{
          width: 40, height: 40,
          border: "3px solid #ecfdf5",
          borderTopColor: "#10b981",
          borderRadius: "50%",
          animation: "spin 0.7s linear infinite"
        }} />
        <p style={{ margin: 0, color: "#6b7280", fontSize: 14 }}>Memuat dashboard mentor...</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div style={{ textAlign: "center", padding: 40 }}>
        <p style={{ color: "#6b7280" }}>Tidak ada data ditemukan.</p>
      </div>
    );
  }

  /* ── Category distribution counts ── */
  const catCounts = Object.entries(data.distribution);

  return (
    <div style={{ display: "grid", gap: 20 }}>

      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
        <div>
          <p style={{ margin: "0 0 2px", fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, color: "#9ca3af" }}>
            Mentor · Admin
          </p>
          <h1 style={{ margin: 0, fontSize: "clamp(20px, 4vw, 28px)", fontWeight: 900, color: "#111827" }}>
            Dashboard Hasil Survei
          </h1>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button
            onClick={() => void load(mentorKey)}
            style={{
              borderRadius: 8, border: "1.5px solid #e5e7eb",
              background: "#fff", color: "#374151", fontWeight: 600, fontSize: 13,
              padding: "8px 16px", cursor: "pointer"
            }}
          >
            🔄 Refresh
          </button>
          <button
            onClick={handleLogout}
            style={{
              borderRadius: 8, border: "1.5px solid #fecaca",
              background: "#fff", color: "#dc2626", fontWeight: 600, fontSize: 13,
              padding: "8px 16px", cursor: "pointer"
            }}
          >
            🔓 Keluar
          </button>
          <Link
            href="/"
            style={{
              borderRadius: 8, border: "none",
              background: "linear-gradient(135deg, #059669, #10b981)",
              color: "#fff", fontWeight: 700, fontSize: 13,
              padding: "8px 16px", textDecoration: "none",
              display: "inline-flex", alignItems: "center", gap: 6
            }}
          >
            ← Ke Form Survei
          </Link>
        </div>
      </div>

      {/* Stat cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 14 }}>
        <StatCard label="Total Peserta" value={data.totalRespondents} icon="👥" accent="#059669" />
        {catCounts.map(([cat, count], i) => (
          <StatCard key={cat} label={cat} value={count} icon={["🏆", "🌟", "🌱", "💪"][i] ?? "📊"} accent={CHART_COLORS[i]} />
        ))}
      </div>

      {/* Charts */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16 }}>
        <div style={{
          background: "#fff", borderRadius: 18, border: "1px solid #e5e7eb",
          padding: "22px 20px", boxShadow: "0 1px 4px rgba(0,0,0,0.06)"
        }}>
          <h2 style={{ margin: "0 0 16px", fontSize: 15, fontWeight: 800, color: "#111827" }}>
            🕸️ Radar Kekuatan per Kategori
          </h2>
          {radarData && (
            <Radar
              data={radarData}
              options={{
                scales: { r: { min: 0, max: 5, ticks: { stepSize: 1, font: { size: 10 } }, pointLabels: { font: { size: 11, weight: "bold" } } } },
                plugins: { legend: { display: false } }
              }}
            />
          )}
        </div>

        <div style={{
          background: "#fff", borderRadius: 18, border: "1px solid #e5e7eb",
          padding: "22px 20px", boxShadow: "0 1px 4px rgba(0,0,0,0.06)"
        }}>
          <h2 style={{ margin: "0 0 16px", fontSize: 15, fontWeight: 800, color: "#111827" }}>
            🍩 Distribusi Kategori Peserta
          </h2>
          {distData && (
            <Doughnut
              data={distData}
              options={{
                plugins: {
                  legend: { position: "bottom", labels: { padding: 14, font: { size: 12 } } }
                },
                cutout: "65%"
              }}
            />
          )}
        </div>
      </div>

      {/* Table */}
      <div style={{
        background: "#fff", borderRadius: 18, border: "1px solid #e5e7eb",
        boxShadow: "0 1px 4px rgba(0,0,0,0.06)", overflow: "hidden"
      }}>
        <div style={{ padding: "20px 22px 14px", borderBottom: "1px solid #f3f4f6" }}>
          <h2 style={{ margin: 0, fontSize: 15, fontWeight: 800, color: "#111827" }}>
            📋 Daftar Peserta ({data.totalRespondents})
          </h2>
        </div>
        <div style={{ overflowX: "auto" }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Timestamp</th>
                <th>Nama</th>
                <th>Kelas</th>
                <th>Skor</th>
                <th>Kategori</th>
              </tr>
            </thead>
            <tbody>
              {data.rows.map((row, index) => (
                <tr key={`${row.timestamp}-${index}`}>
                  <td style={{ color: "#9ca3af", fontWeight: 700 }}>{index + 1}</td>
                  <td style={{ color: "#9ca3af", fontSize: 12 }}>
                    {new Date(row.timestamp).toLocaleString("id-ID", { dateStyle: "short", timeStyle: "short" })}
                  </td>
                  <td style={{ fontWeight: 700 }}>{row.nama}</td>
                  <td>{row.kelas}</td>
                  <td>
                    <span style={{
                      fontWeight: 800,
                      color: CATEGORY_COLOR[row.category] ?? "#374151"
                    }}>
                      {row.total}
                    </span>
                    <span style={{ color: "#9ca3af", fontSize: 11 }}>/120</span>
                  </td>
                  <td>
                    <span style={{
                      display: "inline-block",
                      padding: "3px 10px",
                      borderRadius: 999,
                      fontSize: 11,
                      fontWeight: 700,
                      background: CATEGORY_BG[row.category] ?? "#f3f4f6",
                      color: CATEGORY_COLOR[row.category] ?? "#374151"
                    }}>
                      {row.category}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {data.rows.length === 0 && (
            <div style={{ padding: "40px 20px", textAlign: "center" }}>
              <p style={{ margin: 0, color: "#9ca3af", fontSize: 14 }}>Belum ada peserta yang mengisi survei.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
