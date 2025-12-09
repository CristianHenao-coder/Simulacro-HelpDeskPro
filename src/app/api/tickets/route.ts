
import { NextResponse } from "next/server";
import dbConnect from "@/src/lib/db";
import Ticket from "@/src/models/Ticket";
import User from "@/src/models/User";
import { sendEmail } from "@/src/helpers/email";
import { ticketCreatedTemplate } from "@/src/helpers/emailTemplates";

export async function GET(request: Request) {
  try {
    await dbConnect();

    const { searchParams } = new URL(request.url);
    const email = request.headers.get("x-user-email");

    if (!email) {
      return NextResponse.json(
        { message: "No autorizado: falta email" },
        { status: 401 }
      );
    }

    const user = await User.findOne({ email }).select("_id role").lean();
    if (!user) {
      return NextResponse.json(
        { message: "Usuario no encontrado" },
        { status: 404 }
      );
    }

    const isAgent = user.role === "agent";

    const ticketId = searchParams.get("ticketId");
    const status = searchParams.get("status");
    const priority = searchParams.get("priority");

    //  Si viene ticketId, devolvemos solo ese
    if (ticketId) {
      const ticket = await Ticket.findById(ticketId).lean();

      if (!ticket) {
        return NextResponse.json(
          { message: "Ticket no encontrado" },
          { status: 404 }
        );
      }

      // si es cliente, validar que el ticket sea suyo
      if (!isAgent && String(ticket.createdBy) !== String(user._id)) {
        return NextResponse.json(
          { message: "No autorizado para ver este ticket" },
          { status: 403 }
        );
      }

      return NextResponse.json({ ticket }, { status: 200 });
    }

    
    const filter: any = {};

    if (isAgent) {
      if (status) filter.status = status;
      if (priority) filter.priority = priority;
    } else {
      filter.createdBy = user._id;
    }

    const tickets = await Ticket.find(filter)
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ tickets }, { status: 200 });
  } catch (error) {
    console.error("Error en GET /api/tickets:", error);
    return NextResponse.json(
      { message: "Error interno del servidor" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    await dbConnect();

    const emailHeader = request.headers.get("x-user-email");
    if (!emailHeader) {
      return NextResponse.json(
        { message: "No autorizado: falta email" },
        { status: 401 }
      );
    }

    // ahora necesitamos también name y email reales
    const user = await User.findOne({ email: emailHeader })
      .select("_id name email role")
      .lean();

    if (!user) {
      return NextResponse.json(
        { message: "Usuario no encontrado" },
        { status: 404 }
      );
    }

    const body = await request.json();
    const { title, description, priority = "medium" } = body;

    if (!title || !description) {
      return NextResponse.json(
        { message: "Title y description son obligatorios" },
        { status: 400 }
      );
    }

    // 1) Crear ticket
    const ticket = await Ticket.create({
      title,
      description,
      priority,
      createdBy: user._id,
    });

    // 2) Enviar correo de confirmación
    const html = ticketCreatedTemplate({
      name: user.name || "Cliente",
      ticketId: ticket._id.toString(),
      title,
    });

    await sendEmail(
      user.email,
      "HelpDeskPro - Tu ticket ha sido creado",
      html
    );

    return NextResponse.json(
      { message: "Ticket creado correctamente", ticket },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error en POST /api/tickets:", error);
    return NextResponse.json(
      { message: "Error interno del servidor" },
      { status: 500 }
    );
  }
}


export async function PUT(request: Request) {
  try {
    await dbConnect();

    const email = request.headers.get("x-user-email");
    if (!email) {
      return NextResponse.json(
        { message: "No autorizado: falta email" },
        { status: 401 }
      );
    }

    const user = await User.findOne({ email }).select("_id role").lean();
    if (!user) {
      return NextResponse.json(
        { message: "Usuario no encontrado" },
        { status: 404 }
      );
    }

    // Solo agente puede actualizar tickets
    if (user.role !== "agent") {
      return NextResponse.json(
        { message: "No autorizado: solo agentes pueden actualizar tickets" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { ticketId, status, priority, assignedTo } = body;

    if (!ticketId) {
      return NextResponse.json(
        { message: "ticketId es obligatorio" },
        { status: 400 }
      );
    }

    const update: any = {};
    if (status) update.status = status;
    if (priority) update.priority = priority;
    if (assignedTo) update.assignedTo = assignedTo;

    const updated = await Ticket.findByIdAndUpdate(
      ticketId,
      update,
      { new: true }
    ).lean();

    if (!updated) {
      return NextResponse.json(
        { message: "Ticket no encontrado" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Ticket actualizado correctamente", ticket: updated },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error en PUT /api/tickets:", error);
    return NextResponse.json(
      { message: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
