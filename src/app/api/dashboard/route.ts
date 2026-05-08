import { NextResponse } from "next/server";
import { computeCategoryAverages, CATEGORIES } from "@/lib/survey";
import { getAllResponses } from "@/lib/googleSheets";

export async function GET(req: Request) {
  try {
    const mentorKey = process.env.MENTOR_DASHBOARD_KEY;
    if (!mentorKey) {
      return NextResponse.json(
        { message: "MENTOR_DASHBOARD_KEY belum diset di environment." },
        { status: 500 }
      );
    }

    const providedKey = req.headers.get("x-mentor-key");
    if (!providedKey || providedKey !== mentorKey) {
      return NextResponse.json(
        { message: "Dashboard ini khusus mentor. Kunci akses tidak valid." },
        { status: 401 }
      );
    }

    const responses = await getAllResponses();

    const distribution = {
      "Strong Visionary Leader": 0,
      "Reliable Manager": 0,
      "Potential Leader": 0,
      "Supporting Member": 0
    };

    responses.forEach((r) => {
      if (r.category in distribution) {
        distribution[r.category as keyof typeof distribution] += 1;
      }
    });

    const radarAverage = CATEGORIES.reduce<Record<string, number>>((acc, category) => {
      const allValues = responses.map((r) => computeCategoryAverages(r.scores)[category]);
      const avg = allValues.length
        ? Number(
            (allValues.reduce((sum, v) => sum + v, 0) / allValues.length).toFixed(2)
          )
        : 0;
      acc[category] = avg;
      return acc;
    }, {});

    return NextResponse.json({
      totalRespondents: responses.length,
      radarAverage,
      distribution,
      rows: responses
    });
  } catch (error) {
    return NextResponse.json(
      {
        message:
          error instanceof Error
            ? error.message
            : "Gagal memuat data dashboard."
      },
      { status: 500 }
    );
  }
}
