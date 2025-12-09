// src/cron/ticketReminders.ts
import dbConnect from "@/src/lib/db";
import Ticket from "@/src/models/Ticket";
import Comment from "@/src/models/Comment";
import User from "@/src/models/User";
import { sendEmail } from "@/src/helpers/email";
import { ticketReminderTemplate } from "@/src/helpers/emailTemplates";

const REMINDER_HOURS = 2; // por ejemplo: tickets sin respuesta por más de 2 horas

export async function runTicketReminderJob() {
  console.log("[CRON] Iniciando job de recordatorios de tickets sin respuesta...");

  await dbConnect();

  const cutoff = new Date(Date.now() - REMINDER_HOURS * 60 * 60 * 1000);

  // 1. Buscar tickets abiertos o en progreso, más viejos que cutoff
  const tickets = await Ticket.find({
    status: { $in: ["open", "in_progress"] },
    createdAt: { $lte: cutoff },
  }).lean();

  console.log(`[CRON] Tickets candidatos: ${tickets.length}`);

  for (const t of tickets) {
    // 2. Revisar si ya tienen comentarios
    const commentsCount = await Comment.countDocuments({ ticketId: t._id });
    if (commentsCount > 0) {
      continue; // ya tienen respuesta, no enviamos recordatorio
    }

    // 3. Determinar a quién enviar el correo
    let agentEmail: string | null = null;
    let agentName = "Agente";

    if (t.assignedTo) {
      const agent = await User.findById(t.assignedTo)
        .select("name email")
        .lean();

      if (agent?.email) {
        agentEmail = agent.email;
        if (agent.name) agentName = agent.name;
      }
    }

    // Si no hay agente asignado, envía a correo general del soporte
    if (!agentEmail) {
      agentEmail =
        process.env.SUPPORT_EMAIL || process.env.MAIL_USER || null;
    }

    if (!agentEmail) {
      console.warn(
        `[CRON] No se encontró email de destino para ticket ${t._id}`
      );
      continue;
    }

    const html = ticketReminderTemplate({
      agentName,
      ticketId: t._id.toString(),
      title: t.title,
    });

    const subject = `Recordatorio: Ticket sin respuesta - ${t.title}`;

    console.log(
      `[CRON] Enviando recordatorio de ticket ${t._id} a ${agentEmail}`
    );

    await sendEmail(agentEmail, subject, html);
  }

  console.log("[CRON] Job de recordatorios finalizado.");
}
