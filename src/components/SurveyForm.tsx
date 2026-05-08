"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { AYAT_POOL, QUOTE_POOL, pickByScore, QUESTIONS } from "@/lib/survey";

type FormData = {
  nama: string;
  kelas: string;
  scores: Record<number, number>;
};

type SubmitResult = {
  total: number; // hanya untuk pilih ayat & quote, tidak ditampilkan
  category: string;
};

const SCALE_OPTIONS = [
  { value: 1, emoji: "😶", label: "1", detail: "Sangat Tidak Setuju" },
  { value: 2, emoji: "🙁", label: "2", detail: "Tidak Setuju" },
  { value: 3, emoji: "😐", label: "3", detail: "Netral" },
  { value: 4, emoji: "🙂", label: "4", detail: "Setuju" },
  { value: 5, emoji: "😄", label: "5", detail: "Sangat Setuju" }
];

const CATEGORY_META: Record<string, {
  emoji: string; color: string; colorDark: string; bg: string;
  gradient: string; desc: string; tag: string;
}> = {
  "Strong Visionary Leader": {
    emoji: "🏆",
    color: "#059669",
    colorDark: "#064e3b",
    bg: "#ecfdf5",
    gradient: "linear-gradient(135deg, #064e3b 0%, #059669 55%, #10b981 100%)",
    desc: "Kamu memiliki visi yang kuat dan karakter yang matang. Saatnya membawa orang-orang di sekitarmu menuju kebaikan yang lebih besar.",
    tag: "Pemimpin Visioner"
  },
  "Reliable Manager": {
    emoji: "🌟",
    color: "#0369a1",
    colorDark: "#0c4a6e",
    bg: "#e0f2fe",
    gradient: "linear-gradient(135deg, #0c4a6e 0%, #0369a1 55%, #0ea5e9 100%)",
    desc: "Kamu adalah sosok yang dapat diandalkan dan konsisten. Amanah yang kamu emban selalu terjaga dengan baik.",
    tag: "Manajer Andalan"
  },
  "Potential Leader": {
    emoji: "🌱",
    color: "#059669",
    colorDark: "#065f46",
    bg: "#d1fae5",
    gradient: "linear-gradient(135deg, #065f46 0%, #059669 55%, #34d399 100%)",
    desc: "Ada potensi besar yang sedang tumbuh dalam dirimu. Terus asah karakter dan kemampuanmu — perjalananmu baru dimulai.",
    tag: "Pemimpin Masa Depan"
  },
  "Supporting Member": {
    emoji: "💪",
    color: "#b45309",
    colorDark: "#78350f",
    bg: "#fef3c7",
    gradient: "linear-gradient(135deg, #78350f 0%, #b45309 55%, #f59e0b 100%)",
    desc: "Setiap bangunan besar dimulai dari fondasi yang kokoh. Peranmu sebagai anggota yang solid adalah kunci kekuatan tim.",
    tag: "Anggota Solid"
  }
};

// Confetti dots config
const CONFETTI = [
  { color: "#10b981", x: 15, delay: 0 },
  { color: "#f59e0b", x: 30, delay: 0.1 },
  { color: "#3b82f6", x: 50, delay: 0.05 },
  { color: "#ec4899", x: 65, delay: 0.15 },
  { color: "#8b5cf6", x: 80, delay: 0.08 },
  { color: "#10b981", x: 90, delay: 0.2 },
];

export default function SurveyForm() {
  const [step, setStep] = useState<"identity" | "questions" | "result">("identity");
  const [form, setForm] = useState<FormData>({ nama: "", kelas: "", scores: {} });
  const [currentIndex, setCurrentIndex] = useState(0);
  const [slideDir, setSlideDir] = useState<"right" | "left">("right");
  const [animKey, setAnimKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [showConfetti, setShowConfetti] = useState(false);
  const [result, setResult] = useState<SubmitResult | null>(null);

  // ── Scores disimpan di ref (sync) DAN state (untuk UI) ──
  // scoresRef adalah sumber kebenaran saat submit — tidak terpengaruh async batching
  const scoresRef = useRef<Record<number, number>>({});
  const namaRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (step === "identity") namaRef.current?.focus();
  }, [step]);

  const totalQuestions = QUESTIONS.length;
  const totalAnswered = Object.keys(form.scores).length;
  const progress = Math.round((totalAnswered / totalQuestions) * 100);
  const activeQuestion = QUESTIONS[currentIndex];

  const encouragement =
    progress < 25 ? "Yuk mulai, sebentar kok! 😊"
      : progress < 60 ? "Bagus! Teruskan, kamu di jalur yang benar 💪"
        : progress < 90 ? "Hampir selesai, sedikit lagi! 🚀"
          : "Tinggal satu langkah lagi, finish! 🎉";

  const handleIdentityNext = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!form.nama.trim() || !form.kelas.trim()) return;
    setStep("questions");
  };

  const navigateTo = (newIndex: number) => {
    setSlideDir(newIndex > currentIndex ? "right" : "left");
    setAnimKey((k) => k + 1);
    setCurrentIndex(newIndex);
  };

  const handleChooseScore = (questionId: number, value: number) => {
    const alreadyAnswered = scoresRef.current[questionId] !== undefined;
    // 1. Update ref SYNCHRONOUSLY — ini yang dipakai saat submit
    scoresRef.current[questionId] = value;
    // 2. Update state untuk UI (async, tapi tidak masalah karena submit pakai ref)
    setForm((prev) => ({ ...prev, scores: { ...prev.scores, [questionId]: value } }));
    if (!alreadyAnswered && currentIndex < totalQuestions - 1) {
      setTimeout(() => navigateTo(currentIndex + 1), 180);
    }
  };

  const handleSubmit = async () => {
    setError("");
    // Validasi dari ref (bukan state) supaya tidak ada stale data
    const answeredCount = Object.keys(scoresRef.current).length;
    if (answeredCount !== totalQuestions) {
      setError(`Masih ada ${totalQuestions - answeredCount} pertanyaan yang belum dijawab.`);
      return;
    }

    setSubmitting(true);
    try {
      // Baca dari ref — selalu sync, tidak pernah stale
      const scores = QUESTIONS.map((q) => {
        const v = scoresRef.current[q.id];
        if (v === undefined) throw new Error(`Jawaban Q${q.id} tidak ditemukan.`);
        return v;
      });
      const res = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nama: form.nama, kelas: form.kelas, scores })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message ?? "Terjadi kesalahan.");
      setResult({ total: data.total, category: data.category });
      setStep("result");
      setTimeout(() => setShowConfetti(true), 200);
      setTimeout(() => setShowConfetti(false), 2200);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengirim. Coba lagi ya.");
    } finally {
      setSubmitting(false);
    }
  };

  /* ─────────────── STEP: IDENTITY ─────────────── */
  if (step === "identity") {
    return (
      <div className="fade-in-up" style={{ display: "grid", gap: 16 }}>
        <div className="card">
          <div style={{ marginBottom: 20 }}>
            <p style={{ margin: "0 0 4px", fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, color: "#9ca3af" }}>
              Langkah 1 dari 2
            </p>
            <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: "#111827" }}>
              Perkenalkan Dirimu ✍️
            </h2>
            <p style={{ margin: "6px 0 0", fontSize: 14, color: "#6b7280" }}>
              Data ini digunakan untuk pemetaan profil kepemimpinan dan dijaga kerahasiaannya.
            </p>
          </div>

          <form onSubmit={handleIdentityNext} style={{ display: "grid", gap: 12 }}>
            <div>
              <label style={{ display: "block", marginBottom: 6, fontSize: 13, fontWeight: 600, color: "#374151" }}>
                Nama Lengkap
              </label>
              <input
                ref={namaRef}
                className="form-input"
                type="text"
                placeholder="Masukkan nama lengkap kamu"
                value={form.nama}
                onChange={(e) => setForm((prev) => ({ ...prev, nama: e.target.value }))}
                required
                minLength={2}
              />
            </div>
            <div>
              <label style={{ display: "block", marginBottom: 6, fontSize: 13, fontWeight: 600, color: "#374151" }}>
                Kelas
              </label>
              <input
                className="form-input"
                type="text"
                placeholder="Contoh: XI IPA 2"
                value={form.kelas}
                onChange={(e) => setForm((prev) => ({ ...prev, kelas: e.target.value }))}
                required
                minLength={1}
              />
            </div>
            <button
              type="submit"
              style={{
                marginTop: 4,
                width: "100%",
                borderRadius: 12,
                border: "none",
                background: "linear-gradient(135deg, #059669, #10b981)",
                color: "#fff",
                fontWeight: 700,
                fontSize: 15,
                padding: "13px 20px",
                boxShadow: "0 4px 14px rgba(5,150,105,0.25)"
              }}
            >
              Mulai Survei →
            </button>
          </form>
        </div>

        {/* Info card */}
        <div style={{
          borderRadius: 14,
          background: "#f0f9ff",
          border: "1px solid #bae6fd",
          padding: "16px 20px",
          display: "flex",
          gap: 12,
          alignItems: "flex-start"
        }}>
          <span style={{ fontSize: 20, flexShrink: 0 }}>ℹ️</span>
          <div>
            <p style={{ margin: "0 0 4px", fontSize: 13, fontWeight: 700, color: "#0369a1" }}>Cara Pengisian</p>
            <p style={{ margin: 0, fontSize: 13, color: "#0c4a6e", lineHeight: 1.6 }}>
              Terdapat <strong>24 pernyataan</strong> dengan skala <strong>1–5</strong>. Pilih seberapa besar pernyataan tersebut mencerminkan dirimu. Jujur lebih penting dari jawaban yang "terkesan bagus".
            </p>
          </div>
        </div>
      </div>
    );
  }

  /* ─────────────── STEP: RESULT ─────────────── */
  if (step === "result" && result) {
    const meta = CATEGORY_META[result.category] ?? CATEGORY_META["Supporting Member"];
    const ayat = pickByScore(AYAT_POOL[result.category] ?? AYAT_POOL["Supporting Member"], result.total);
    const quote = pickByScore(QUOTE_POOL[result.category] ?? QUOTE_POOL["Supporting Member"], result.total + 1);

    return (
      <div style={{ display: "grid", gap: 18, position: "relative" }}>

        {/* Confetti burst */}
        {showConfetti && (
          <div style={{ position: "fixed", top: "30%", left: 0, right: 0, pointerEvents: "none", zIndex: 999 }}>
            {CONFETTI.map((c, i) => (
              <div key={i} className="confetti-dot" style={{
                left: `${c.x}%`,
                background: c.color,
                animationDelay: `${c.delay}s`,
                animationDuration: "1.4s"
              }} />
            ))}
          </div>
        )}

        {/* ── Salam pembuka ── */}
        <div style={{
          textAlign: "center",
          padding: "10px 0 4px",
          animation: "fadeInDown 0.5s ease forwards"
        }}>
          <p style={{
            margin: 0,
            fontSize: "clamp(22px, 5vw, 28px)",
            fontWeight: 700,
            color: meta.color,
            fontFamily: "'Amiri', serif",
            direction: "rtl",
            lineHeight: 1.8
          }}>
            بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ
          </p>
          <p style={{
            margin: "6px 0 0",
            fontSize: 12,
            color: "#9ca3af",
            fontStyle: "italic",
            animation: "fadeIn 0.5s ease 0.3s both"
          }}>
            Dengan menyebut nama Allah Yang Maha Pengasih lagi Maha Penyayang
          </p>
        </div>

        {/* ── Ayat Al-Quran ── */}
        <div className="ayat-card" style={{
          background: meta.bg,
          border: `1.5px solid ${meta.color}30`,
          animation: "slideUp 0.5s ease 0.1s both"
        }}>
          {/* Header */}
          <div style={{
            display: "flex", alignItems: "center", gap: 10, marginBottom: 20
          }}>
            <div style={{
              width: 36, height: 36, borderRadius: 10,
              background: meta.gradient,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 16, flexShrink: 0,
              boxShadow: `0 4px 14px ${meta.color}40`
            }}>📖</div>
            <div>
              <p style={{ margin: 0, fontSize: 11, fontWeight: 800, color: meta.color, textTransform: "uppercase", letterSpacing: 1.2 }}>
                Ayat Untukmu
              </p>
              <p style={{ margin: 0, fontSize: 11, color: "#9ca3af" }}>Al-Quran Al-Karim</p>
            </div>
          </div>

          {/* Arabic */}
          <p className="ayat-arabic" style={{
            margin: "0 0 16px",
            fontSize: "clamp(22px, 5.5vw, 30px)",
            fontWeight: 700,
            lineHeight: 2.2,
            color: meta.colorDark,
            textAlign: "right",
            direction: "rtl"
          }}>
            {ayat.arabic}
          </p>

          {/* Divider */}
          <div style={{
            height: 1,
            background: `linear-gradient(90deg, transparent, ${meta.color}50, transparent)`,
            margin: "0 0 16px"
          }} />

          {/* Latin */}
          <p className="ayat-latin" style={{
            margin: "0 0 14px",
            fontSize: 13,
            fontStyle: "italic",
            color: "#6b7280",
            lineHeight: 1.7
          }}>
            {ayat.latin}
          </p>

          {/* Terjemah */}
          <p className="ayat-terjemah" style={{
            margin: "0 0 16px",
            fontSize: 15,
            color: "#1f2937",
            lineHeight: 1.85,
            fontWeight: 500
          }}>
            <span style={{ color: meta.color, fontWeight: 900, fontSize: 22, lineHeight: 0.5, verticalAlign: "middle", marginRight: 2 }}>"</span>
            {ayat.terjemah}
            <span style={{ color: meta.color, fontWeight: 900, fontSize: 22, lineHeight: 0.5, verticalAlign: "middle", marginLeft: 2 }}>"</span>
          </p>

          {/* Surah badge */}
          <div className="ayat-surah" style={{ display: "flex", justifyContent: "flex-end" }}>
            <span style={{
              display: "inline-flex", alignItems: "center", gap: 6,
              background: meta.gradient,
              color: "#fff",
              fontSize: 11, fontWeight: 700,
              padding: "5px 14px",
              borderRadius: 999,
              boxShadow: `0 3px 10px ${meta.color}40`
            }}>
              ✦ {ayat.surah}
            </span>
          </div>
        </div>

        {/* ── Quote Motivasi ── */}
        <div className="quote-card" style={{ animation: "slideUp 0.5s ease 0.25s both" }}>
          {/* Header */}
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 18 }}>
            <div style={{
              width: 36, height: 36, borderRadius: 10,
              background: "linear-gradient(135deg, #f9fafb, #f3f4f6)",
              border: "1.5px solid #e5e7eb",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 16, flexShrink: 0
            }}>✨</div>
            <div>
              <p style={{ margin: 0, fontSize: 11, fontWeight: 800, color: "#374151", textTransform: "uppercase", letterSpacing: 1.2 }}>
                Kata Bijak
              </p>
              <p style={{ margin: 0, fontSize: 11, color: "#9ca3af" }}>Dari para ulama & tokoh Islam</p>
            </div>
          </div>

          <p style={{
            margin: "0 0 16px",
            fontSize: 16,
            fontStyle: "italic",
            color: "#111827",
            lineHeight: 1.85,
            fontWeight: 500,
            position: "relative", zIndex: 1,
            animation: "revealText 0.6s ease 0.35s both"
          }}>
            "{quote.text}"
          </p>

          <div style={{
            display: "flex", justifyContent: "flex-end",
            animation: "fadeInUp 0.4s ease 0.5s both"
          }}>
            <span style={{
              fontSize: 12, fontWeight: 700,
              color: "#9ca3af",
              display: "flex", alignItems: "center", gap: 5
            }}>
              <span style={{
                display: "inline-block", width: 20, height: 1.5,
                background: "#d1d5db", verticalAlign: "middle"
              }} />
              {quote.source}
            </span>
          </div>
        </div>

        {/* ── Nama peserta ── */}
        <div style={{
          textAlign: "center",
          animation: "fadeInUp 0.4s ease 0.4s both"
        }}>
          <p style={{ margin: 0, fontSize: 13, color: "#9ca3af" }}>
            Semoga bermanfaat untuk perjalananmu,{" "}
            <strong style={{ color: meta.color }}>{form.nama}</strong> 🌿
          </p>
        </div>

        {/* ── Actions ── */}
        <div style={{
          animation: "fadeInUp 0.4s ease 0.5s both"
        }}>
          <button
            onClick={() => {
              scoresRef.current = {};
              setForm({ nama: "", kelas: "", scores: {} });
              setCurrentIndex(0);
              setResult(null);
              setStep("identity");
            }}
            style={{
              width: "100%",
              borderRadius: 14,
              border: "none",
              background: "linear-gradient(135deg, #f9fafb, #f3f4f6)",
              color: "#374151",
              fontWeight: 700, fontSize: 14, padding: "14px 16px",
              cursor: "pointer",
              boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
              transition: "all 0.2s ease"
            }}
          >
            ↩ Isi Survei Lagi
          </button>
        </div>
      </div>
    );
  }

  /* ─────────────── STEP: QUESTIONS ─────────────── */
  return (
    <div style={{ display: "grid", gap: 16 }}>
      {/* Progress Header */}
      <div className="card" style={{ padding: "18px 22px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
          <div>
            <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: "#374151" }}>
              {form.nama} · {form.kelas}
            </p>
            <p style={{ margin: "2px 0 0", fontSize: 12, color: "#9ca3af" }}>{encouragement}</p>
          </div>
          <div style={{
            borderRadius: 999,
            background: totalAnswered === totalQuestions ? "#ecfdf5" : "#ecfdf5",
            color: totalAnswered === totalQuestions ? "#065f46" : "#059669",
            padding: "4px 12px",
            fontSize: 13,
            fontWeight: 800
          }}>
            {totalAnswered}/{totalQuestions}
          </div>
        </div>

        {/* Progress bar */}
        <div style={{ height: 6, borderRadius: 999, background: "#f3f4f6", overflow: "hidden" }}>
          <div
            className="progress-fill"
            style={{
              height: "100%",
              borderRadius: 999,
              background: "linear-gradient(90deg, #059669, #10b981)",
              width: `${progress}%`
            }}
          />
        </div>

        {/* Question dots */}
        <div style={{ marginTop: 12, display: "flex", gap: 4, flexWrap: "wrap" }}>
          {QUESTIONS.map((q, i) => (
            <button
              key={q.id}
              type="button"
              onClick={() => navigateTo(i)}
              title={`Pertanyaan ${i + 1}`}
              style={{
                width: 8, height: 8, borderRadius: "50%", border: "none",
                background:
                  i === currentIndex ? "#059669"
                    : form.scores[q.id] !== undefined ? "#6ee7b7"
                      : "#e5e7eb",
                cursor: "pointer",
                padding: 0,
                flexShrink: 0,
                transition: "background 0.2s, transform 0.2s",
                transform: i === currentIndex ? "scale(1.4)" : "scale(1)"
              }}
            />
          ))}
        </div>
      </div>

      {/* Question Card */}
      {activeQuestion && (
        <div
          key={animKey}
          className={`card ${slideDir === "right" ? "slide-in-right" : "slide-in-left"}`}
          style={{ padding: "24px 22px" }}
        >
          {/* Category label */}
          <div style={{ marginBottom: 14 }}>
            <span style={{
              display: "inline-block",
              borderRadius: 6,
              background: "#ecfdf5",
              color: "#059669",
              fontSize: 11,
              fontWeight: 800,
              textTransform: "uppercase",
              letterSpacing: 0.8,
              padding: "3px 10px"
            }}>
              {activeQuestion.category}
            </span>
            <span style={{ marginLeft: 8, fontSize: 12, color: "#9ca3af", fontWeight: 600 }}>
              #{currentIndex + 1} dari {totalQuestions}
            </span>
          </div>

          {/* Question text */}
          <p style={{
            margin: "0 0 20px",
            fontSize: "clamp(16px, 2.5vw, 20px)",
            fontWeight: 700,
            lineHeight: 1.5,
            color: "#111827"
          }}>
            {activeQuestion.text}
          </p>

          {/* Scale options */}
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(5, 1fr)",
            gap: 8
          }}>
            {SCALE_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => handleChooseScore(activeQuestion.id, option.value)}
                className={`scale-btn${form.scores[activeQuestion.id] === option.value ? " selected" : ""}`}
              >
                <div style={{ fontSize: 20, marginBottom: 4 }}>{option.emoji}</div>
                <div style={{ fontSize: 13, fontWeight: 800 }}>{option.label}</div>
                <div style={{ fontSize: 10, fontWeight: 500, opacity: 0.65, marginTop: 2, lineHeight: 1.3 }}>
                  {option.detail}
                </div>
              </button>
            ))}
          </div>

          {/* Navigation */}
          <div style={{ marginTop: 20, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
            <button
              type="button"
              onClick={() => navigateTo(currentIndex - 1)}
              disabled={currentIndex === 0}
              className="nav-btn"
            >
              ← Sebelumnya
            </button>

            {form.scores[activeQuestion.id] === undefined && (
              <p style={{ margin: 0, fontSize: 12, color: "#9ca3af", fontWeight: 500, textAlign: "center" }}>
                Pilih jawaban untuk lanjut
              </p>
            )}

            {currentIndex < totalQuestions - 1 ? (
              <button
                type="button"
                onClick={() => navigateTo(currentIndex + 1)}
                className="nav-btn primary"
              >
                Berikutnya →
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitting}
                className="nav-btn primary"
                style={{
                  background: "linear-gradient(135deg, #059669, #10b981)",
                  border: "none",
                  padding: "10px 20px"
                }}
              >
                {submitting ? (
                  <><span className="spinner" />Mengirim...</>
                ) : (
                  "Kirim Jawaban 🚀"
                )}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div style={{
          borderRadius: 12,
          background: "#fef2f2",
          border: "1px solid #fecaca",
          padding: "12px 16px",
          display: "flex",
          gap: 10,
          alignItems: "flex-start"
        }}>
          <span style={{ fontSize: 16 }}>⚠️</span>
          <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: "#dc2626" }}>{error}</p>
        </div>
      )}

      {/* Sticky Submit bar — only show when all answered */}
      {totalAnswered === totalQuestions && step === "questions" && (
        <div style={{
          position: "sticky",
          bottom: 12,
          borderRadius: 14,
          background: "linear-gradient(135deg, #065f46, #059669)",
          padding: "16px 20px",
          boxShadow: "0 8px 28px rgba(5,150,105,0.25)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12
        }}>
          <div>
            <p style={{ margin: "0 0 2px", fontSize: 13, fontWeight: 700, color: "#fff" }}>
              ✅ Semua {totalQuestions} pertanyaan selesai!
            </p>
            <p style={{ margin: 0, fontSize: 12, color: "rgba(255,255,255,0.75)" }}>
              Siap kirim jawaban kamu?
            </p>
          </div>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={submitting}
            style={{
              flexShrink: 0,
              borderRadius: 10,
              border: "none",
              backgroundColor: "#fff",
              color: "#065f46",
              fontWeight: 800,
              fontSize: 14,
              padding: "11px 20px",
              boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
              whiteSpace: "nowrap"
            }}
          >
            {submitting ? "Mengirim..." : "Kirim Sekarang 🚀"}
          </button>
        </div>
      )}
    </div>
  );
}
