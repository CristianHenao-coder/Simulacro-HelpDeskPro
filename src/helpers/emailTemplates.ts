

// Template: correo cuando se crea un ticket
interface TicketCreatedTemplateParams {
  name: string;
  ticketId: string;
  title: string;
}

export function ticketCreatedTemplate({
  name,
  ticketId,
  title,
}: TicketCreatedTemplateParams): string {
  return `
    <!DOCTYPE html>
    <html lang="es">
      <head>
        <meta charset="UTF-8" />
        <title>Ticket creado - HelpDeskPro</title>
      </head>
      <body style="font-family: Arial, sans-serif; background-color: #f4f4f4; padding: 20px;">
        <div style="
          max-width: 600px;
          margin: 0 auto;
          background-color: #ffffff;
          border-radius: 8px;
          padding: 20px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.05);
        ">
          <h2 style="color: #16a34a; margin-bottom: 10px;">
            Tu ticket ha sido creado ✅
          </h2>

          <p>Hola <strong>${name}</strong>,</p>

          <p>
            Hemos recibido tu solicitud de soporte en <strong>HelpDeskPro</strong>.
          </p>

          <p style="margin-top: 16px; margin-bottom: 8px;">
            <strong>Resumen del ticket:</strong>
          </p>
          <ul>
            <li><strong>ID:</strong> ${ticketId}</li>
            <li><strong>Título:</strong> ${title}</li>
            <li><strong>Estado inicial:</strong> Abierto</li>
          </ul>

          <p style="margin-top: 16px;">
            Uno de nuestros agentes revisará tu caso y te responderá lo antes posible.
            Por favor, permanece atento a tu correo para futuras actualizaciones.
          </p>

          <p style="margin-top: 24px; font-size: 12px; color: #555;">
            Atentamente,<br />
            <strong>Equipo HelpDeskPro</strong>
          </p>
        </div>
      </body>
    </html>
  `;
}

//  correo de recordatorio para tickets sin respuesta
interface TicketReminderTemplateParams {
  agentName: string;
  ticketId: string;
  title: string;
}

export function ticketReminderTemplate({
  agentName,
  ticketId,
  title,
}: TicketReminderTemplateParams): string {
  return `
    <!DOCTYPE html>
    <html lang="es">
      <head>
        <meta charset="UTF-8" />
        <title>Recordatorio de ticket pendiente - HelpDeskPro</title>
      </head>
      <body style="font-family: Arial, sans-serif; background-color: #f4f4f4; padding: 20px;">
        <div style="
          max-width: 600px;
          margin: 0 auto;
          background-color: #ffffff;
          border-radius: 8px;
          padding: 20px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.05);
        ">
          <h2 style="color: #f97316; margin-bottom: 10px;">
            Recordatorio de ticket sin respuesta ⏰
          </h2>

          <p>Hola <strong>${agentName}</strong>,</p>

          <p>
            Tienes un ticket que sigue <strong>sin respuesta</strong> dentro del tiempo esperado.
          </p>

          <p style="margin-top: 16px; margin-bottom: 8px;">
            <strong>Detalles del ticket:</strong>
          </p>
          <ul>
            <li><strong>ID:</strong> ${ticketId}</li>
            <li><strong>Título:</strong> ${title}</li>
            <li><strong>Estado:</strong> Abierto / En progreso</li>
          </ul>

          <p style="margin-top: 16px;">
            Te recomendamos revisar este ticket y responder al cliente lo antes posible
            para mantener una buena experiencia de soporte.
          </p>

          <p style="margin-top: 24px; font-size: 12px; color: #555;">
            Atentamente,<br />
            <strong>Equipo HelpDeskPro</strong>
          </p>
        </div>
      </body>
    </html>
  `;
}
