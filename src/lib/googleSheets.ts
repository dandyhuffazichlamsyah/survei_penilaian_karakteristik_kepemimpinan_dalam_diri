import { google } from "googleapis";

export type SurveySubmission = {
  nama: string;
  kelas: string;
  scores: number[];
  total: number;
  category: string;
};

const SHEET_NAME = process.env.GOOGLE_SHEET_TAB_NAME ?? "Responses";

function getSheetsClient() {
  const clientEmail = process.env.GOOGLE_CLIENT_EMAIL;
  const privateKey = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, "\n");
  if (!clientEmail || !privateKey) {
    throw new Error("GOOGLE_CLIENT_EMAIL / GOOGLE_PRIVATE_KEY belum diset.");
  }

  const auth = new google.auth.JWT({
    email: clientEmail,
    key: privateKey,
    scopes: ["https://www.googleapis.com/auth/spreadsheets"]
  });

  return google.sheets({ version: "v4", auth });
}

export async function appendSurveyRow(data: SurveySubmission) {
  const spreadsheetId = process.env.GOOGLE_SHEET_ID;
  if (!spreadsheetId) throw new Error("GOOGLE_SHEET_ID belum diset.");

  const sheets = getSheetsClient();
  // Timestamp WIB (UTC+7) — format: YYYY-MM-DD HH.MM.SS WIB
  const _d = new Date();
  const _wib = new Date(_d.getTime() + 7 * 60 * 60 * 1000);
  const _p = (n: number) => String(n).padStart(2, "0");
  const now = `${_wib.getUTCFullYear()}-${_p(_wib.getUTCMonth() + 1)}-${_p(_wib.getUTCDate())} ${_p(_wib.getUTCHours())}.${_p(_wib.getUTCMinutes())}.${_p(_wib.getUTCSeconds())} WIB`;

  // Struktur kolom: A=Timestamp B=Nama C=Kelas D=Q1..AA=Q24 AB=Total AC=Kategori
  // TIDAK ada kolom Jabatan — sesuai header sheet aktual
  const values = [
    now,
    data.nama,
    data.kelas,
    ...data.scores,   // D=Q1, E=Q2, ..., AA=Q24  (24 kolom)
    data.total,       // AB
    data.category     // AC
  ];

  await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: `${SHEET_NAME}!A:AC`,
    valueInputOption: "USER_ENTERED",
    requestBody: {
      values: [values]
    }
  });
}

export async function getAllResponses() {
  const spreadsheetId = process.env.GOOGLE_SHEET_ID;
  if (!spreadsheetId) throw new Error("GOOGLE_SHEET_ID belum diset.");

  const sheets = getSheetsClient();
  const result = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: `${SHEET_NAME}!A:AC`
  });

  const rows = result.data.values ?? [];
  if (rows.length <= 1) return [];

  // Struktur kolom aktual: A=Timestamp B=Nama C=Kelas D=Q1..AA=Q24 AB=Total AC=Kategori
  // index:                  0           1      2       3  ..  26     27      28
  return rows.slice(1).map((row) => ({
    timestamp: row[0] ?? "",
    nama: row[1] ?? "",
    kelas: row[2] ?? "",
    scores: Array.from({ length: 24 }, (_, i) => Number(row[3 + i] ?? 0)),
    total: Number(row[27] ?? 0),
    category: row[28] ?? ""
  }));
}
