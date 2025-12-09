// src/app/api/cron/reminders/route.ts
import { NextResponse } from "next/server";
import { runTicketReminderJob } from "@/src/cron/ticketReminders";

export async function GET(request: Request) {
  try {
    const secret = request.headers.get("x-cron-secret");

    // Opcional: proteger el endpoint con una "clave"
    if (process.env.CRON_SECRET && secret !== process.env.CRON_SECRET) {
      return NextResponse.json(
        { message: "No autorizado para ejecutar el cron" },
        { status: 401 }
      );
    }

    await runTicketReminderJob();

    return NextResponse.json(
      { message: "Job de recordatorios ejecutado correctamente" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error en /api/cron/reminders:", error);
    return NextResponse.json(
      { message: "Error interno al ejecutar el job" },
      { status: 500 }
    );
  }
}
