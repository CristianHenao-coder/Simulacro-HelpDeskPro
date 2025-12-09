// app/api/tickets/[id]/route.ts

import { NextResponse } from "next/server";
import dbConnect from "@/src/lib/db";
import Ticket from "@/src/models/Ticket";
import User from "@/src/models/User";

type Props = {
  params: Promise<{ id: string }>;
};

// GET para obtener un ticket por ID
export async function GET(request: Request, { params }: Props) {
  try {
    await dbConnect();

    // Ahora params es una Promise, debemos usar await
    const { id: ticketId } = await params;

    if (!ticketId) {
      return NextResponse.json(
        { message: "ID de ticket faltante" },
        { status: 400 }
      );
    }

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

    // Buscar ticket por ID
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
  } catch (error) {
    console.error(`Error en GET /api/tickets/[id]:`, error);
    return NextResponse.json(
      { message: "Error interno del servidor" },
      { status: 500 }
    );
  }
}