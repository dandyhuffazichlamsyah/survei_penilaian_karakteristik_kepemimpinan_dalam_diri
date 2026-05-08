/**
 * ════════════════════════════════════════════════════════════
 *  SURVEI KEPEMIMPINAN ROHIS — Google Apps Script
 *
 *  STRUKTUR KOLOM RESPONSES SHEET (29 kolom total):
 *  A     = Timestamp
 *  B     = Nama
 *  C     = Kelas
 *  D–AA  = Q1–Q24  (24 soal)
 *    D–H   = Q1–Q5   → Karakter & Integritas      (5 soal)
 *    I–L   = Q6–Q9   → Keteladanan & Spiritual     (4 soal)
 *    M–P   = Q10–Q13 → Visi & Strategi             (4 soal)
 *    Q–T   = Q14–Q17 → Komunikasi & Influence      (4 soal)
 *    U–AA  = Q18–Q24 → Manajemen Tim & Ketahanan   (7 soal)
 *  AB    = Total Skor
 *  AC    = Kategori
 *
 *  PENTING: Sheet locale in_ID → separator formula = titik koma (;)
 *
 *  HOW TO USE:
 *  1. Buka Google Sheet → Extensions → Apps Script
 *  2. Hapus semua kode, paste kode ini, Save (Ctrl+S)
 *  3. Pilih fungsi "setupAll" → Run ▶ → izinkan akses
 * ════════════════════════════════════════════════════════════
 */

const RESP = "Responses";
const DASH = "Dashboard";
const CSTAT = "Category Stats";
const SCORE = "Scoring Rules";

const E900 = "#064e3b", E700 = "#047857", E600 = "#059669", E100 = "#d1fae5", E50 = "#ecfdf5";
const B700 = "#1d4ed8", B100 = "#dbeafe", B50 = "#eff6ff";
const A700 = "#b45309", A100 = "#fef3c7";
const P700 = "#7e22ce", P100 = "#f3e8ff";
const O700 = "#c2410c", O100 = "#ffedd5";
const R700 = "#b91c1c", R100 = "#fee2e2";
const G2 = "#f3f4f6", G6 = "#4b5563", G9 = "#111827", WHT = "#ffffff";

// Kolom D=Q1(4), H=Q5(8), I=Q6(9), L=Q9(12), M=Q10(13), P=Q13(16),
//         Q=Q14(17), T=Q17(20), U=Q18(21), AA=Q24(27), AB=Total(28), AC=Kategori(29)
const CATS = [
  { name: "Karakter & Integritas", startCol: 4, count: 5, colStart: "D", colEnd: "H", bg: E50, fg: E900, accent: E600 },
  { name: "Keteladanan & Spiritual", startCol: 9, count: 4, colStart: "I", colEnd: "L", bg: B50, fg: B700, accent: B700 },
  { name: "Visi & Strategi", startCol: 13, count: 4, colStart: "M", colEnd: "P", bg: A100, fg: A700, accent: A700 },
  { name: "Komunikasi & Influence", startCol: 17, count: 4, colStart: "Q", colEnd: "T", bg: P100, fg: P700, accent: P700 },
  { name: "Manajemen Tim & Ketahanan", startCol: 21, count: 7, colStart: "U", colEnd: "AA", bg: O100, fg: O700, accent: O700 },
];

const SCORE_CATS = [
  { name: "Strong Visionary Leader", min: 105, max: 120, bg: E100, fg: E900, emoji: "🏆" },
  { name: "Reliable Manager", min: 85, max: 104, bg: B100, fg: B700, emoji: "🌟" },
  { name: "Potential Leader", min: 65, max: 84, bg: A100, fg: A700, emoji: "🌱" },
  { name: "Supporting Member", min: 0, max: 64, bg: R100, fg: R700, emoji: "💪" },
];

function setupAll() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  ensureTab(ss, RESP);
  ensureTab(ss, DASH);
  ensureTab(ss, CSTAT);
  ensureTab(ss, SCORE);
  // Hapus tab Read-Only jika ada
  var ro = ss.getSheetByName("Read-Only");
  if (ro) ss.deleteSheet(ro);
  reorderTabs(ss);
  setupResponsesSheet(ss);
  setupDashboardSheet(ss);
  setupCategoryStatsSheet(ss);
  setupScoringRulesSheet(ss);
  SpreadsheetApp.getUi().alert("✅ Setup selesai!");
}

// ════════════════════════════════════════════════════════════
//  1. RESPONSES SHEET
//  Kolom: A=Timestamp B=Nama C=Kelas D=Q1..AA=Q24 AB=Total AC=Kategori
// ════════════════════════════════════════════════════════════
function setupResponsesSheet(ss) {
  var sh = ss.getSheetByName(RESP);
  sh.clearFormats();
  sh.clearConditionalFormatRules();
  sh.getBandings().forEach(function (b) { b.remove(); });

  var qLabels = [];
  for (var i = 1; i <= 24; i++) qLabels.push("Q" + i);
  var headers = ["Timestamp", "Nama", "Kelas"].concat(qLabels).concat(["Total", "Kategori"]);
  // Total 29 kolom: A B C D..AA AB AC
  sh.getRange(1, 1, 1, headers.length).setValues([headers]);

  var hdr = sh.getRange(1, 1, 1, headers.length);
  hdr.setBackground(G9).setFontColor(WHT).setFontWeight("bold")
    .setFontSize(10).setHorizontalAlignment("center")
    .setVerticalAlignment("middle").setWrap(false);
  sh.setRowHeight(1, 36);

  // Color category groups in header
  CATS.forEach(function (c) {
    sh.getRange(1, c.startCol, 1, c.count).setBackground(c.accent).setFontColor(WHT);
  });
  sh.getRange(1, 28, 1, 1).setBackground(E700).setFontColor(WHT); // AB = Total
  sh.getRange(1, 29, 1, 1).setBackground(E900).setFontColor(WHT); // AC = Kategori

  sh.setColumnWidth(1, 155); sh.setColumnWidth(2, 175); sh.setColumnWidth(3, 75);
  for (var i = 4; i <= 27; i++) sh.setColumnWidth(i, 42);
  sh.setColumnWidth(28, 70); sh.setColumnWidth(29, 165);

  sh.setFrozenRows(1);
  sh.setFrozenColumns(2);

  var katRange = sh.getRange(2, 29, 1000, 1);
  var cfRules = SCORE_CATS.map(function (sc) {
    return SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(sc.name)
      .setBackground(sc.bg).setFontColor(sc.fg).setBold(true)
      .setRanges([katRange]).build();
  });
  sh.setConditionalFormatRules(cfRules);
  sh.getRange(2, 1, 1000, headers.length)
    .applyRowBanding(SpreadsheetApp.BandingTheme.LIGHT_GREY, false, false);
  SpreadsheetApp.flush();
}

// ════════════════════════════════════════════════════════════
//  2. DASHBOARD SHEET
// ════════════════════════════════════════════════════════════
function setupDashboardSheet(ss) {
  var sh = ss.getSheetByName(DASH);
  sh.clear();
  sh.clearConditionalFormatRules();
  sh.getBandings().forEach(function (b) { b.remove(); });
  [30, 240, 130, 30, 240, 130, 30].forEach(function (w, i) { sh.setColumnWidth(i + 1, w); });

  var r = 1;
  mergeStyle(sh, r, 1, 3, 7, { bg: E900, fg: WHT, size: 20, bold: true, align: "center", valign: "middle" })
    .setValue("🏆  DASHBOARD KEPEMIMPINAN ROHIS");
  sh.setRowHeight(r, 20); sh.setRowHeight(r + 1, 36); sh.setRowHeight(r + 2, 20); r += 3;
  mergeStyle(sh, r, 1, 1, 7, { bg: E700, fg: WHT, size: 10, align: "center", valign: "middle" })
    .setValue("Survei Penilaian Karakteristik Kepemimpinan — Data Real-time");
  sh.setRowHeight(r, 24); r++;
  sh.setRowHeight(r, 12); r++;

  sectionHeader(sh, r, "📊  RINGKASAN PESERTA", 2, 5); sh.setRowHeight(r, 30); r++;

  // AB=Total, AC=Kategori (locale in_ID: separator ;)
  var statsLeft = [
    ["👥 Total Peserta", "=IFERROR(COUNTA('" + RESP + "'!B2:B1000);0)"],
    ["📈 Rata-rata Skor", "=IFERROR(TEXT(AVERAGE('" + RESP + "'!AB2:AB1000);\"0,0\");\"-\")"],
    ["🏅 Skor Tertinggi", "=IFERROR(MAX('" + RESP + "'!AB2:AB1000);\"-\")"],
    ["📉 Skor Terendah", "=IFERROR(MIN('" + RESP + "'!AB2:AB1000);\"-\")"],
  ];
  var statsRight = [
    ["🏆 Strong Visionary Leader", "=IFERROR(COUNTIF('" + RESP + "'!AC2:AC1000;\"Strong Visionary Leader\");0)"],
    ["🌟 Reliable Manager", "=IFERROR(COUNTIF('" + RESP + "'!AC2:AC1000;\"Reliable Manager\");0)"],
    ["🌱 Potential Leader", "=IFERROR(COUNTIF('" + RESP + "'!AC2:AC1000;\"Potential Leader\");0)"],
    ["💪 Supporting Member", "=IFERROR(COUNTIF('" + RESP + "'!AC2:AC1000;\"Supporting Member\");0)"],
  ];
  for (var i = 0; i < 4; i++) { statRow(sh, r, statsLeft[i], statsRight[i], i); sh.setRowHeight(r, 38); r++; }
  sh.setRowHeight(r, 12); r++;

  sectionHeader(sh, r, "📐  RATA-RATA NILAI PER KATEGORI", 2, 5); sh.setRowHeight(r, 30); r++;
  sh.getRange(r, 2).setValue("Kategori").setFontWeight("bold").setBackground(G2).setFontColor(G9);
  sh.getRange(r, 3).setValue("Rata-rata (max 5)").setFontWeight("bold").setBackground(G2).setFontColor(G9).setHorizontalAlignment("center");
  sh.setRowHeight(r, 28); r++;

  CATS.forEach(function (c) {
    var f = "=IFERROR(TEXT(AVERAGE('" + RESP + "'!" + c.colStart + "2:" + c.colEnd + "1000);\"0,00\");\"-\")";
    sh.getRange(r, 2).setValue(c.name).setBackground(c.bg).setFontColor(c.fg).setFontWeight("bold").setFontSize(10);
    sh.getRange(r, 3).setFormula(f).setBackground(c.bg).setFontColor(c.fg).setFontWeight("bold").setFontSize(14).setHorizontalAlignment("center");
    sh.setRowHeight(r, 34); r++;
  });
  sh.setRowHeight(r, 12); r++;

  sectionHeader(sh, r, "🎯  DISTRIBUSI KATEGORI PESERTA", 2, 5); sh.setRowHeight(r, 30); r++;
  sh.getRange(r, 2).setValue("Kategori").setFontWeight("bold").setBackground(G2).setFontColor(G9);
  sh.getRange(r, 3).setValue("Jumlah").setFontWeight("bold").setBackground(G2).setFontColor(G9).setHorizontalAlignment("center");
  sh.getRange(r, 5).setValue("Persentase").setFontWeight("bold").setBackground(G2).setFontColor(G9).setHorizontalAlignment("center");
  sh.setRowHeight(r, 28); r++;

  SCORE_CATS.forEach(function (sc) {
    var cf = "=IFERROR(COUNTIF('" + RESP + "'!AC2:AC1000;\"" + sc.name + "\");0)";
    var pf = "=IFERROR(TEXT(C" + r + "/MAX(COUNTA('" + RESP + "'!B2:B1000);1);\"0,0%\");\"-\")";
    sh.getRange(r, 2).setValue(sc.emoji + "  " + sc.name).setBackground(sc.bg).setFontColor(sc.fg).setFontWeight("bold");
    sh.getRange(r, 3).setFormula(cf).setBackground(sc.bg).setFontColor(sc.fg).setFontWeight("bold").setFontSize(14).setHorizontalAlignment("center");
    sh.getRange(r, 5).setFormula(pf).setBackground(sc.bg).setFontColor(sc.fg).setHorizontalAlignment("center");
    sh.setRowHeight(r, 34); r++;
  });
  sh.setFrozenRows(0);
  SpreadsheetApp.flush();
}

// ════════════════════════════════════════════════════════════
//  3. CATEGORY STATS SHEET
// ════════════════════════════════════════════════════════════
function setupCategoryStatsSheet(ss) {
  var sh = ss.getSheetByName(CSTAT);
  sh.clear();
  sh.getBandings().forEach(function (b) { b.remove(); });

  var headers = ["#", "Nama", "Kelas", "Total", "Kategori",
    "Karakter\n& Integritas", "Keteladanan\n& Spiritual",
    "Visi &\nStrategi", "Komunikasi\n& Influence", "Manajemen Tim\n& Ketahanan"];
  sh.getRange(1, 1, 1, headers.length).setValues([headers]);
  var hdr = sh.getRange(1, 1, 1, headers.length);
  hdr.setBackground(E900).setFontColor(WHT).setFontWeight("bold")
    .setFontSize(10).setHorizontalAlignment("center").setVerticalAlignment("middle").setWrap(true);
  sh.setRowHeight(1, 48);
  [E600, B700, A700, P700, O700].forEach(function (c, i) { sh.getRange(1, 6 + i).setBackground(c); });
  [40, 180, 70, 65, 165, 100, 100, 100, 100, 115].forEach(function (w, i) { sh.setColumnWidth(i + 1, w); });
  sh.setFrozenRows(1); sh.setFrozenColumns(2);

  // AB=Total(28→col28), AC=Kategori(29→col29)
  // Q1 di kolom D (index 3), Q24 di kolom AA (index 26)
  sh.getRange(2, 1).setFormula("=IFERROR(IF('" + RESP + "'!B2=\"\";\"\";" + "ROW()-1);\"\")");
  sh.getRange(2, 2).setFormula("=IFERROR(IF('" + RESP + "'!B2=\"\";\"\";" + "'" + RESP + "'!B2);\"\")");
  sh.getRange(2, 3).setFormula("=IFERROR(IF('" + RESP + "'!B2=\"\";\"\";" + "'" + RESP + "'!C2);\"\")");
  sh.getRange(2, 4).setFormula("=IFERROR(IF('" + RESP + "'!B2=\"\";\"\";" + "'" + RESP + "'!AB2);\"\")");
  sh.getRange(2, 5).setFormula("=IFERROR(IF('" + RESP + "'!B2=\"\";\"\";" + "'" + RESP + "'!AC2);\"\")");
  sh.getRange(2, 6).setFormula("=IFERROR(IF('" + RESP + "'!B2=\"\";\"\";TEXT(AVERAGE('" + RESP + "'!D2:H2);\"0,00\"));\"\")");
  sh.getRange(2, 7).setFormula("=IFERROR(IF('" + RESP + "'!B2=\"\";\"\";TEXT(AVERAGE('" + RESP + "'!I2:L2);\"0,00\"));\"\")");
  sh.getRange(2, 8).setFormula("=IFERROR(IF('" + RESP + "'!B2=\"\";\"\";TEXT(AVERAGE('" + RESP + "'!M2:P2);\"0,00\"));\"\")");
  sh.getRange(2, 9).setFormula("=IFERROR(IF('" + RESP + "'!B2=\"\";\"\";TEXT(AVERAGE('" + RESP + "'!Q2:T2);\"0,00\"));\"\")");
  sh.getRange(2, 10).setFormula("=IFERROR(IF('" + RESP + "'!B2=\"\";\"\";TEXT(AVERAGE('" + RESP + "'!U2:AA2);\"0,00\"));\"\")");
  sh.getRange(2, 1, 1, 10).copyTo(sh.getRange(2, 1, 500, 10));

  var katR = sh.getRange(2, 5, 500, 1);
  var cfRules = SCORE_CATS.map(function (sc) {
    return SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(sc.name).setBackground(sc.bg).setFontColor(sc.fg).setBold(true)
      .setRanges([katR]).build();
  });
  sh.setConditionalFormatRules(cfRules);
  sh.getRange(2, 1, 500, 10).applyRowBanding(SpreadsheetApp.BandingTheme.LIGHT_GREY, false, false);
  SpreadsheetApp.flush();
}

// ════════════════════════════════════════════════════════════
//  4. SCORING RULES SHEET
// ════════════════════════════════════════════════════════════
function setupScoringRulesSheet(ss) {
  var sh = ss.getSheetByName(SCORE);
  sh.clear(); sh.getBandings().forEach(function (b) { b.remove(); });
  [30, 50, 200, 110, 110, 300, 30].forEach(function (w, i) { sh.setColumnWidth(i + 1, w); });
  var r = 1;

  mergeStyle(sh, r, 1, 3, 7, { bg: E900, fg: WHT, size: 16, bold: true, align: "center", valign: "middle" })
    .setValue("📏  PANDUAN PENILAIAN & SKORING");
  sh.setRowHeight(r, 18); sh.setRowHeight(r + 1, 32); sh.setRowHeight(r + 2, 18); r += 3;
  sh.setRowHeight(r, 10); r++;

  sectionHeader(sh, r, "🎖️  KATEGORI SKOR TOTAL (Maks: 120)", 2, 5); sh.setRowHeight(r, 30); r++;
  ["Emoji", "Kategori", "Skor Min", "Skor Maks", "Keterangan"].forEach(function (h, i) {
    sh.getRange(r, 2 + i).setValue(h).setBackground(G9).setFontColor(WHT).setFontWeight("bold").setHorizontalAlignment("center");
  });
  sh.setRowHeight(r, 28); r++;
  var descs = ["Visi kuat, karakter matang, siap memimpin ke level berikutnya",
    "Konsisten, dapat diandalkan, mampu mengelola tim dengan baik",
    "Ada potensi besar — terus asah karakter & kemampuan kepemimpinan",
    "Anggota solid yang perlu berkembang & menunjukkan lebih banyak dedikasi"];
  SCORE_CATS.forEach(function (sc, i) {
    sh.getRange(r, 2).setValue(sc.emoji).setHorizontalAlignment("center");
    sh.getRange(r, 3).setValue(sc.name).setFontWeight("bold").setFontColor(sc.fg).setBackground(sc.bg);
    sh.getRange(r, 4).setValue(sc.min).setHorizontalAlignment("center").setBackground(sc.bg).setFontColor(sc.fg).setFontWeight("bold");
    sh.getRange(r, 5).setValue(sc.max).setHorizontalAlignment("center").setBackground(sc.bg).setFontColor(sc.fg).setFontWeight("bold");
    sh.getRange(r, 6).setValue(descs[i]).setWrap(true).setBackground(sc.bg).setFontColor(sc.fg);
    sh.setRowHeight(r, 36); r++;
  });
  sh.setRowHeight(r, 14); r++;

  sectionHeader(sh, r, "⚖️  SKALA JAWABAN (1–5)", 2, 5); sh.setRowHeight(r, 30); r++;
  ["Nilai", "Emoji", "Artinya"].forEach(function (h, i) {
    sh.getRange(r, 2 + i).setValue(h).setBackground(G9).setFontColor(WHT).setFontWeight("bold").setHorizontalAlignment("center");
  });
  sh.setRowHeight(r, 28); r++;
  [[1, "😶", "Sangat Tidak Setuju — Tidak mencerminkan diri sama sekali"],
  [2, "🙁", "Tidak Setuju — Jarang mencerminkan diri"],
  [3, "😐", "Netral — Kadang-kadang mencerminkan diri"],
  [4, "🙂", "Setuju — Sering mencerminkan diri"],
  [5, "😄", "Sangat Setuju — Selalu mencerminkan diri"]].forEach(function (row) {
    sh.getRange(r, 2).setValue(row[0]).setHorizontalAlignment("center").setFontWeight("bold").setFontSize(14);
    sh.getRange(r, 3).setValue(row[1]).setHorizontalAlignment("center").setFontSize(16);
    sh.getRange(r, 4, 1, 3).merge().setValue(row[2]).setWrap(true);
    sh.setRowHeight(r, 34); r++;
  });
  sh.setRowHeight(r, 14); r++;

  sectionHeader(sh, r, "📋  RINCIAN KATEGORI SOAL", 2, 5); sh.setRowHeight(r, 30); r++;
  ["Kategori", "Soal", "Jumlah Soal", "Kolom di Sheet"].forEach(function (h, i) {
    sh.getRange(r, 2 + i).setValue(h).setBackground(G9).setFontColor(WHT)
      .setFontWeight("bold").setHorizontalAlignment(i > 0 ? "center" : "left");
  });
  sh.setRowHeight(r, 28); r++;
  var colLabels = ["D – H", "I – L", "M – P", "Q – T", "U – AA"];
  var qNums = ["1 – 5", "6 – 9", "10 – 13", "14 – 17", "18 – 24"];
  CATS.forEach(function (c, i) {
    sh.getRange(r, 2).setValue(c.name).setFontWeight("bold").setFontColor(c.fg).setBackground(c.bg);
    sh.getRange(r, 3).setValue(qNums[i]).setHorizontalAlignment("center").setBackground(c.bg).setFontColor(c.fg);
    sh.getRange(r, 4).setValue(c.count).setHorizontalAlignment("center").setBackground(c.bg).setFontColor(c.fg).setFontWeight("bold");
    sh.getRange(r, 5).setValue(colLabels[i]).setHorizontalAlignment("center").setBackground(c.bg).setFontColor(c.fg);
    sh.setRowHeight(r, 34); r++;
  });
  SpreadsheetApp.flush();
}

// ════════════════════════════════════════════════════════════
//  HELPERS
// ════════════════════════════════════════════════════════════
function ensureTab(ss, name) { if (!ss.getSheetByName(name)) ss.insertSheet(name); }

function reorderTabs(ss) {
  [RESP, DASH, CSTAT, SCORE].forEach(function (name, i) {
    var sh = ss.getSheetByName(name);
    if (sh) { ss.setActiveSheet(sh); ss.moveActiveSheet(i + 1); }
  });
}

function mergeStyle(sh, row, col, rowSpan, colSpan, opts) {
  var range = sh.getRange(row, col, rowSpan, colSpan).merge();
  if (opts.bg) range.setBackground(opts.bg);
  if (opts.fg) range.setFontColor(opts.fg);
  if (opts.size) range.setFontSize(opts.size);
  if (opts.bold) range.setFontWeight("bold");
  if (opts.align) range.setHorizontalAlignment(opts.align);
  if (opts.valign) range.setVerticalAlignment(opts.valign);
  return range;
}

function sectionHeader(sh, row, title, col, span) {
  sh.getRange(row, col, 1, span).merge().setValue(title)
    .setBackground(G9).setFontColor(WHT).setFontWeight("bold").setFontSize(11)
    .setHorizontalAlignment("left").setVerticalAlignment("middle");
}

function statRow(sh, row, left, right, idx) {
  var bg = idx % 2 === 0 ? E50 : WHT;
  sh.getRange(row, 2).setValue(left[0]).setBackground(bg).setFontColor(G6).setFontWeight("bold").setFontSize(11);
  sh.getRange(row, 3).setFormula(left[1]).setBackground(bg).setFontColor(E900).setFontWeight("bold").setFontSize(16).setHorizontalAlignment("center");
  sh.getRange(row, 5).setValue(right[0]).setBackground(bg).setFontColor(G6).setFontWeight("bold").setFontSize(11);
  sh.getRange(row, 6).setFormula(right[1]).setBackground(bg).setFontColor(E900).setFontWeight("bold").setFontSize(16).setHorizontalAlignment("center");
}
 * J–M = Q6–Q9   → Keteladanan & Spiritual(4 soal)
  * N–Q = Q10–Q13 → Visi & Strategi(4 soal)
    * R–U = Q14–Q17 → Komunikasi & Influence(4 soal)
      * V–AB = Q18–Q24 → Manajemen Tim & Ketahanan(7 soal)
        * AC    = Total Skor(kolom 29)
          * AD    = Kategori(kolom 30)
            *
 * PENTING: Sheet ini menggunakan locale in_ID(Indonesia)
  * Separator argumen formula = titik koma(;) bukan koma(,)
    *
 * HOW TO USE:
 * 1. Buka Google Sheet → Extensions → Apps Script
  * 2. Hapus semua kode yang ada, paste kode ini
    * 3. Klik Save(Ctrl + S)
      * 4. Pilih fungsi "setupAll" → klik Run ▶
 * 5. Izinkan akses jika diminta
  * ════════════════════════════════════════════════════════════
 */

// ── Tab Names ─────────────────────────────────────────────
const RESP = "Responses";
const DASH = "Dashboard";
const CSTAT = "Category Stats";
const SCORE = "Scoring Rules";

// ── Warna Tema Emerald ────────────────────────────────────
const E900 = "#064e3b", E700 = "#047857", E600 = "#059669";
const E100 = "#d1fae5", E50 = "#ecfdf5";
const B700 = "#1d4ed8", B100 = "#dbeafe", B50 = "#eff6ff";
const A700 = "#b45309", A100 = "#fef3c7";
const P700 = "#7e22ce", P100 = "#f3e8ff";
const O700 = "#c2410c", O100 = "#ffedd5";
const R700 = "#b91c1c", R100 = "#fee2e2";
const G2 = "#f3f4f6", G6 = "#4b5563", G9 = "#111827";
const WHT = "#ffffff";

// ── Definisi Kategori Soal ────────────────────────────────
const CATS = [
  { name: "Karakter & Integritas", startCol: 5, count: 5, colStart: "E", colEnd: "I", bg: E50, fg: E900, accent: E600 },
  { name: "Keteladanan & Spiritual", startCol: 10, count: 4, colStart: "J", colEnd: "M", bg: B50, fg: B700, accent: B700 },
  { name: "Visi & Strategi", startCol: 14, count: 4, colStart: "N", colEnd: "Q", bg: A100, fg: A700, accent: A700 },
  { name: "Komunikasi & Influence", startCol: 18, count: 4, colStart: "R", colEnd: "U", bg: P100, fg: P700, accent: P700 },
  { name: "Manajemen Tim & Ketahanan", startCol: 22, count: 7, colStart: "V", colEnd: "AB", bg: O100, fg: O700, accent: O700 },
];

const SCORE_CATS = [
  { name: "Strong Visionary Leader", min: 105, max: 120, bg: E100, fg: E900, emoji: "🏆" },
  { name: "Reliable Manager", min: 85, max: 104, bg: B100, fg: B700, emoji: "🌟" },
  { name: "Potential Leader", min: 65, max: 84, bg: A100, fg: A700, emoji: "🌱" },
  { name: "Supporting Member", min: 0, max: 64, bg: R100, fg: R700, emoji: "💪" },
];

// ════════════════════════════════════════════════════════════
//  MAIN ENTRY POINT — Jalankan fungsi ini
// ════════════════════════════════════════════════════════════
function setupAll() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  ensureTab(ss, RESP);
  ensureTab(ss, DASH);
  ensureTab(ss, CSTAT);
  ensureTab(ss, SCORE);
  reorderTabs(ss);

  setupResponsesSheet(ss);
  setupDashboardSheet(ss);
  setupCategoryStatsSheet(ss);
  setupScoringRulesSheet(ss);

  SpreadsheetApp.getUi().alert("✅ Setup selesai! Semua tab sudah siap.");
}

// ════════════════════════════════════════════════════════════
//  1. RESPONSES SHEET
// ════════════════════════════════════════════════════════════
function setupResponsesSheet(ss) {
  const sh = ss.getSheetByName(RESP);
  sh.clearFormats();
  sh.clearConditionalFormatRules();
  sh.getBandings().forEach(b => b.remove());

  // Headers: A=Timestamp B=Nama C=Kelas D=Jabatan E..AB=Q1..Q24 AC=Total AD=Kategori
  const qLabels = Array.from({ length: 24 }, (_, i) => "Q" + (i + 1));
  const headers = ["Timestamp", "Nama", "Kelas", "Jabatan"].concat(qLabels).concat(["Total", "Kategori"]);
  sh.getRange(1, 1, 1, headers.length).setValues([headers]);

  const hdr = sh.getRange(1, 1, 1, headers.length);
  hdr.setBackground(G9).setFontColor(WHT).setFontWeight("bold")
    .setFontSize(10).setHorizontalAlignment("center")
    .setVerticalAlignment("middle").setWrap(false);
  sh.setRowHeight(1, 36);

  CATS.forEach(function (c) {
    sh.getRange(1, c.startCol, 1, c.count).setBackground(c.accent).setFontColor(WHT);
  });
  sh.getRange(1, 29, 1, 1).setBackground(E700).setFontColor(WHT); // Total = AC
  sh.getRange(1, 30, 1, 1).setBackground(E900).setFontColor(WHT); // Kategori = AD

  sh.setColumnWidth(1, 155); sh.setColumnWidth(2, 175);
  sh.setColumnWidth(3, 75); sh.setColumnWidth(4, 90);
  for (var i = 5; i <= 28; i++) sh.setColumnWidth(i, 42);
  sh.setColumnWidth(29, 70); sh.setColumnWidth(30, 165);

  sh.setFrozenRows(1);
  sh.setFrozenColumns(2);

  const katRange = sh.getRange(2, 30, 1000, 1);
  const cfRules = SCORE_CATS.map(function (sc) {
    return SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(sc.name)
      .setBackground(sc.bg).setFontColor(sc.fg).setBold(true)
      .setRanges([katRange]).build();
  });
  sh.setConditionalFormatRules(cfRules);

  sh.getRange(2, 1, 1000, headers.length)
    .applyRowBanding(SpreadsheetApp.BandingTheme.LIGHT_GREY, false, false);

  SpreadsheetApp.flush();
}

// ════════════════════════════════════════════════════════════
//  2. DASHBOARD SHEET
//  PENTING: Semua formula pakai separator ; (locale in_ID)
// ════════════════════════════════════════════════════════════
function setupDashboardSheet(ss) {
  const sh = ss.getSheetByName(DASH);
  sh.clear();
  sh.clearConditionalFormatRules();
  sh.getBandings().forEach(function (b) { b.remove(); });

  [30, 240, 130, 30, 240, 130, 30].forEach(function (w, i) { sh.setColumnWidth(i + 1, w); });

  var r = 1;

  // Title banner
  mergeStyle(sh, r, 1, 3, 7, { bg: E900, fg: WHT, size: 20, bold: true, align: "center", valign: "middle" })
    .setValue("🏆  DASHBOARD KEPEMIMPINAN ROHIS");
  sh.setRowHeight(r, 20); sh.setRowHeight(r + 1, 36); sh.setRowHeight(r + 2, 20); r += 3;

  mergeStyle(sh, r, 1, 1, 7, { bg: E700, fg: WHT, size: 10, align: "center", valign: "middle" })
    .setValue("Survei Penilaian Karakteristik Kepemimpinan — Data Real-time");
  sh.setRowHeight(r, 24); r++;
  sh.setRowHeight(r, 12); r++;

  // ── Ringkasan Peserta ──
  sectionHeader(sh, r, "📊  RINGKASAN PESERTA", 2, 5); sh.setRowHeight(r, 30); r++;

  // Separator ; untuk locale in_ID
  var statsLeft = [
    ["👥 Total Peserta", "=IFERROR(COUNTA('" + RESP + "'!B2:B1000);0)"],
    ["📈 Rata-rata Skor", "=IFERROR(TEXT(AVERAGE('" + RESP + "'!AC2:AC1000);\"0,0\");\"-\")"],
    ["🏅 Skor Tertinggi", "=IFERROR(MAX('" + RESP + "'!AC2:AC1000);\"-\")"],
    ["📉 Skor Terendah", "=IFERROR(MIN('" + RESP + "'!AC2:AC1000);\"-\")"],
  ];
  var statsRight = [
    ["🏆 Strong Visionary Leader", "=IFERROR(COUNTIF('" + RESP + "'!AD2:AD1000;\"Strong Visionary Leader\");0)"],
    ["🌟 Reliable Manager", "=IFERROR(COUNTIF('" + RESP + "'!AD2:AD1000;\"Reliable Manager\");0)"],
    ["🌱 Potential Leader", "=IFERROR(COUNTIF('" + RESP + "'!AD2:AD1000;\"Potential Leader\");0)"],
    ["💪 Supporting Member", "=IFERROR(COUNTIF('" + RESP + "'!AD2:AD1000;\"Supporting Member\");0)"],
  ];

  for (var i = 0; i < 4; i++) {
    statRow(sh, r, statsLeft[i], statsRight[i], i);
    sh.setRowHeight(r, 38); r++;
  }
  sh.setRowHeight(r, 12); r++;

  // ── Rata-rata per Kategori ──
  sectionHeader(sh, r, "📐  RATA-RATA NILAI PER KATEGORI", 2, 5); sh.setRowHeight(r, 30); r++;

  sh.getRange(r, 2).setValue("Kategori").setFontWeight("bold").setBackground(G2).setFontColor(G9);
  sh.getRange(r, 3).setValue("Rata-rata (max 5)").setFontWeight("bold").setBackground(G2).setFontColor(G9).setHorizontalAlignment("center");
  sh.setRowHeight(r, 28); r++;

  CATS.forEach(function (c) {
    var formula = "=IFERROR(TEXT(AVERAGE('" + RESP + "'!" + c.colStart + "2:" + c.colEnd + "1000);\"0,00\");\"-\")";
    sh.getRange(r, 2).setValue(c.name).setBackground(c.bg).setFontColor(c.fg).setFontWeight("bold").setFontSize(10);
    sh.getRange(r, 3).setFormula(formula).setBackground(c.bg).setFontColor(c.fg)
      .setFontWeight("bold").setFontSize(14).setHorizontalAlignment("center");
    sh.setRowHeight(r, 34); r++;
  });
  sh.setRowHeight(r, 12); r++;

  // ── Distribusi Kategori ──
  sectionHeader(sh, r, "🎯  DISTRIBUSI KATEGORI PESERTA", 2, 5); sh.setRowHeight(r, 30); r++;

  sh.getRange(r, 2).setValue("Kategori").setFontWeight("bold").setBackground(G2).setFontColor(G9);
  sh.getRange(r, 3).setValue("Jumlah").setFontWeight("bold").setBackground(G2).setFontColor(G9).setHorizontalAlignment("center");
  sh.getRange(r, 5).setValue("Persentase").setFontWeight("bold").setBackground(G2).setFontColor(G9).setHorizontalAlignment("center");
  sh.setRowHeight(r, 28); r++;

  SCORE_CATS.forEach(function (sc) {
    var countFormula = "=IFERROR(COUNTIF('" + RESP + "'!AD2:AD1000;\"" + sc.name + "\");0)";
    var pctFormula = "=IFERROR(TEXT(C" + r + "/MAX(COUNTA('" + RESP + "'!B2:B1000);1);\"0,0%\");\"-\")";
    sh.getRange(r, 2).setValue(sc.emoji + "  " + sc.name).setBackground(sc.bg).setFontColor(sc.fg).setFontWeight("bold");
    sh.getRange(r, 3).setFormula(countFormula).setBackground(sc.bg).setFontColor(sc.fg).setFontWeight("bold").setFontSize(14).setHorizontalAlignment("center");
    sh.getRange(r, 5).setFormula(pctFormula).setBackground(sc.bg).setFontColor(sc.fg).setHorizontalAlignment("center");
    sh.setRowHeight(r, 34); r++;
  });

  sh.setFrozenRows(0);
  SpreadsheetApp.flush();
}

// ════════════════════════════════════════════════════════════
//  3. CATEGORY STATS SHEET
// ════════════════════════════════════════════════════════════
function setupCategoryStatsSheet(ss) {
  const sh = ss.getSheetByName(CSTAT);
  sh.clear();
  sh.getBandings().forEach(function (b) { b.remove(); });

  var headers = [
    "#", "Nama", "Kelas", "Total", "Kategori",
    "Karakter\n& Integritas", "Keteladanan\n& Spiritual",
    "Visi &\nStrategi", "Komunikasi\n& Influence", "Manajemen Tim\n& Ketahanan"
  ];
  sh.getRange(1, 1, 1, headers.length).setValues([headers]);

  var hdr = sh.getRange(1, 1, 1, headers.length);
  hdr.setBackground(E900).setFontColor(WHT).setFontWeight("bold")
    .setFontSize(10).setHorizontalAlignment("center")
    .setVerticalAlignment("middle").setWrap(true);
  sh.setRowHeight(1, 48);

  [E600, B700, A700, P700, O700].forEach(function (c, i) { sh.getRange(1, 6 + i).setBackground(c); });
  [40, 180, 70, 65, 165, 100, 100, 100, 100, 115].forEach(function (w, i) { sh.setColumnWidth(i + 1, w); });
  sh.setFrozenRows(1);
  sh.setFrozenColumns(2);

  // Seed row 2 dengan formula locale in_ID (separator ;)
  sh.getRange(2, 1).setFormula("=IFERROR(IF('" + RESP + "'!B2=\"\";\"\";" + "ROW()-1);\"\")");
  sh.getRange(2, 2).setFormula("=IFERROR(IF('" + RESP + "'!B2=\"\";\"\";" + "'" + RESP + "'!B2);\"\")");
  sh.getRange(2, 3).setFormula("=IFERROR(IF('" + RESP + "'!B2=\"\";\"\";" + "'" + RESP + "'!C2);\"\")");
  sh.getRange(2, 4).setFormula("=IFERROR(IF('" + RESP + "'!B2=\"\";\"\";" + "'" + RESP + "'!AC2);\"\")");
  sh.getRange(2, 5).setFormula("=IFERROR(IF('" + RESP + "'!B2=\"\";\"\";" + "'" + RESP + "'!AD2);\"\")");
  sh.getRange(2, 6).setFormula("=IFERROR(IF('" + RESP + "'!B2=\"\";\"\";TEXT(AVERAGE('" + RESP + "'!E2:I2);\"0,00\"));\"\")");
  sh.getRange(2, 7).setFormula("=IFERROR(IF('" + RESP + "'!B2=\"\";\"\";TEXT(AVERAGE('" + RESP + "'!J2:M2);\"0,00\"));\"\")");
  sh.getRange(2, 8).setFormula("=IFERROR(IF('" + RESP + "'!B2=\"\";\"\";TEXT(AVERAGE('" + RESP + "'!N2:Q2);\"0,00\"));\"\")");
  sh.getRange(2, 9).setFormula("=IFERROR(IF('" + RESP + "'!B2=\"\";\"\";TEXT(AVERAGE('" + RESP + "'!R2:U2);\"0,00\"));\"\")");
  sh.getRange(2, 10).setFormula("=IFERROR(IF('" + RESP + "'!B2=\"\";\"\";TEXT(AVERAGE('" + RESP + "'!V2:AB2);\"0,00\"));\"\")");

  // Copy down 500 rows
  sh.getRange(2, 1, 1, 10).copyTo(sh.getRange(2, 1, 500, 10));

  var katR = sh.getRange(2, 5, 500, 1);
  var cfRules = SCORE_CATS.map(function (sc) {
    return SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(sc.name)
      .setBackground(sc.bg).setFontColor(sc.fg).setBold(true)
      .setRanges([katR]).build();
  });
  sh.setConditionalFormatRules(cfRules);

  sh.getRange(2, 1, 500, 10)
    .applyRowBanding(SpreadsheetApp.BandingTheme.LIGHT_GREY, false, false);

  SpreadsheetApp.flush();
}

// ════════════════════════════════════════════════════════════
//  4. SCORING RULES SHEET
// ════════════════════════════════════════════════════════════
function setupScoringRulesSheet(ss) {
  const sh = ss.getSheetByName(SCORE);
  sh.clear();
  sh.getBandings().forEach(function (b) { b.remove(); });

  [30, 50, 200, 110, 110, 300, 30].forEach(function (w, i) { sh.setColumnWidth(i + 1, w); });

  var r = 1;

  mergeStyle(sh, r, 1, 3, 7, { bg: E900, fg: WHT, size: 16, bold: true, align: "center", valign: "middle" })
    .setValue("📏  PANDUAN PENILAIAN & SKORING");
  sh.setRowHeight(r, 18); sh.setRowHeight(r + 1, 32); sh.setRowHeight(r + 2, 18); r += 3;
  sh.setRowHeight(r, 10); r++;

  sectionHeader(sh, r, "🎖️  KATEGORI SKOR TOTAL (Maks: 120)", 2, 5); sh.setRowHeight(r, 30); r++;
  ["Emoji", "Kategori", "Skor Min", "Skor Maks", "Keterangan"].forEach(function (h, i) {
    sh.getRange(r, 2 + i).setValue(h).setBackground(G9).setFontColor(WHT)
      .setFontWeight("bold").setHorizontalAlignment("center");
  });
  sh.setRowHeight(r, 28); r++;

  var descriptions = [
    "Visi kuat, karakter matang, siap memimpin ke level berikutnya",
    "Konsisten, dapat diandalkan, mampu mengelola tim dengan baik",
    "Ada potensi besar — terus asah karakter & kemampuan kepemimpinan",
    "Anggota solid yang perlu berkembang & menunjukkan lebih banyak dedikasi",
  ];
  SCORE_CATS.forEach(function (sc, i) {
    sh.getRange(r, 2).setValue(sc.emoji).setHorizontalAlignment("center");
    sh.getRange(r, 3).setValue(sc.name).setFontWeight("bold").setFontColor(sc.fg).setBackground(sc.bg);
    sh.getRange(r, 4).setValue(sc.min).setHorizontalAlignment("center").setBackground(sc.bg).setFontColor(sc.fg).setFontWeight("bold");
    sh.getRange(r, 5).setValue(sc.max).setHorizontalAlignment("center").setBackground(sc.bg).setFontColor(sc.fg).setFontWeight("bold");
    sh.getRange(r, 6).setValue(descriptions[i]).setWrap(true).setBackground(sc.bg).setFontColor(sc.fg);
    sh.setRowHeight(r, 36); r++;
  });
  sh.setRowHeight(r, 14); r++;

  sectionHeader(sh, r, "⚖️  SKALA JAWABAN (1–5)", 2, 5); sh.setRowHeight(r, 30); r++;
  ["Nilai", "Emoji", "Artinya"].forEach(function (h, i) {
    sh.getRange(r, 2 + i).setValue(h).setBackground(G9).setFontColor(WHT)
      .setFontWeight("bold").setHorizontalAlignment("center");
  });
  sh.setRowHeight(r, 28); r++;

  [
    [1, "😶", "Sangat Tidak Setuju — Tidak mencerminkan diri sama sekali"],
    [2, "🙁", "Tidak Setuju — Jarang mencerminkan diri"],
    [3, "😐", "Netral — Kadang-kadang mencerminkan diri"],
    [4, "🙂", "Setuju — Sering mencerminkan diri"],
    [5, "😄", "Sangat Setuju — Selalu mencerminkan diri"],
  ].forEach(function (row) {
    sh.getRange(r, 2).setValue(row[0]).setHorizontalAlignment("center").setFontWeight("bold").setFontSize(14);
    sh.getRange(r, 3).setValue(row[1]).setHorizontalAlignment("center").setFontSize(16);
    sh.getRange(r, 4, 1, 3).merge().setValue(row[2]).setWrap(true);
    sh.setRowHeight(r, 34); r++;
  });
  sh.setRowHeight(r, 14); r++;

  sectionHeader(sh, r, "📋  RINCIAN KATEGORI SOAL", 2, 5); sh.setRowHeight(r, 30); r++;
  ["Kategori", "Soal", "Jumlah Soal", "Kolom di Sheet"].forEach(function (h, i) {
    sh.getRange(r, 2 + i).setValue(h).setBackground(G9).setFontColor(WHT)
      .setFontWeight("bold").setHorizontalAlignment(i > 0 ? "center" : "left");
  });
  sh.setRowHeight(r, 28); r++;

  var colLabels = ["E – I", "J – M", "N – Q", "R – U", "V – AB"];
  var qNums = ["1 – 5", "6 – 9", "10 – 13", "14 – 17", "18 – 24"];
  CATS.forEach(function (c, i) {
    sh.getRange(r, 2).setValue(c.name).setFontWeight("bold").setFontColor(c.fg).setBackground(c.bg);
    sh.getRange(r, 3).setValue(qNums[i]).setHorizontalAlignment("center").setBackground(c.bg).setFontColor(c.fg);
    sh.getRange(r, 4).setValue(c.count).setHorizontalAlignment("center").setBackground(c.bg).setFontColor(c.fg).setFontWeight("bold");
    sh.getRange(r, 5).setValue(colLabels[i]).setHorizontalAlignment("center").setBackground(c.bg).setFontColor(c.fg);
    sh.setRowHeight(r, 34); r++;
  });

  SpreadsheetApp.flush();
}

// ════════════════════════════════════════════════════════════
//  HELPERS
// ════════════════════════════════════════════════════════════
function ensureTab(ss, name) {
  if (!ss.getSheetByName(name)) ss.insertSheet(name);
}

function reorderTabs(ss) {
  [RESP, DASH, CSTAT, SCORE].forEach(function (name, i) {
    var sh = ss.getSheetByName(name);
    if (sh) { ss.setActiveSheet(sh); ss.moveActiveSheet(i + 1); }
  });
}

function mergeStyle(sh, row, col, rowSpan, colSpan, opts) {
  var range = sh.getRange(row, col, rowSpan, colSpan).merge();
  if (opts.bg) range.setBackground(opts.bg);
  if (opts.fg) range.setFontColor(opts.fg);
  if (opts.size) range.setFontSize(opts.size);
  if (opts.bold) range.setFontWeight("bold");
  if (opts.align) range.setHorizontalAlignment(opts.align);
  if (opts.valign) range.setVerticalAlignment(opts.valign);
  return range;
}

function sectionHeader(sh, row, title, col, span) {
  sh.getRange(row, col, 1, span).merge()
    .setValue(title)
    .setBackground(G9).setFontColor(WHT)
    .setFontWeight("bold").setFontSize(11)
    .setHorizontalAlignment("left")
    .setVerticalAlignment("middle");
}

function statRow(sh, row, left, right, idx) {
  var rowBg = idx % 2 === 0 ? E50 : WHT;
  sh.getRange(row, 2).setValue(left[0]).setBackground(rowBg).setFontColor(G6).setFontWeight("bold").setFontSize(11);
  sh.getRange(row, 3).setFormula(left[1]).setBackground(rowBg).setFontColor(E900)
    .setFontWeight("bold").setFontSize(16).setHorizontalAlignment("center");
  sh.getRange(row, 5).setValue(right[0]).setBackground(rowBg).setFontColor(G6).setFontWeight("bold").setFontSize(11);
  sh.getRange(row, 6).setFormula(right[1]).setBackground(rowBg).setFontColor(E900)
    .setFontWeight("bold").setFontSize(16).setHorizontalAlignment("center");
}
