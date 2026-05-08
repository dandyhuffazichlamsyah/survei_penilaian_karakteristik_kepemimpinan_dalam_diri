import { NextResponse } from "next/server";
import { z } from "zod";
import { appendSurveyRow } from "@/lib/googleSheets";
import { getCategory } from "@/lib/survey";

const payloadSchema = z.object({
  nama: z.string().min(2),
  kelas: z.string().min(1),
  scores: z.array(z.number().int().min(1).max(5)).length(24)
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = payloadSchema.parse(body);
    const total = parsed.scores.reduce((a, b) => a + b, 0);
    const category = getCategory(total);

    await appendSurveyRow({
      nama: parsed.nama,
      kelas: parsed.kelas,
      scores: parsed.scores,
      total,
      category
    });

    return NextResponse.json(
      { message: "Berhasil Terkirim", total, category },
      { status: 200 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { message: "Data input tidak valid.", errors: error.issues },
        { status: 400 }
      );
    }
    return NextResponse.json(
      {
        message:
          error instanceof Error
            ? error.message
            : "Terjadi kesalahan server saat menyimpan data."
      },
      { status: 500 }
    );
  }
}
