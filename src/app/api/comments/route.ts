
import { NextResponse } from "next/server";
import dbConnect from "@/src/lib/db";
import Comment from "@/src/models/Comment";
import User from "@/src/models/User";

export async function GET(request: Request) {
  try {
    await dbConnect();

    const { searchParams } = new URL(request.url);
    const ticketId = searchParams.get("ticketId");

    if (!ticketId) {
      return NextResponse.json(
        { message: "ticketId es obligatorio" },
        { status: 400 }
      );
    }

    const comments = await Comment.find({ ticketId })
      .sort({ createdAt: 1 }) // orden cronológico
      .lean();

    return NextResponse.json({ comments }, { status: 200 });
  } catch (error) {
    console.error("Error en GET /api/comments:", error);
    return NextResponse.json(
      { message: "Error interno del servidor" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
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

    const body = await request.json();
    const { ticketId, message } = body;

    if (!ticketId || !message) {
      return NextResponse.json(
        { message: "ticketId y message son obligatorios" },
        { status: 400 }
      );
    }

    const comment = await Comment.create({
      ticketId,
      author: user._id,
      message,
    });

    return NextResponse.json(
      { message: "Comentario agregado correctamente", comment },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error en POST /api/comments:", error);
    return NextResponse.json(
      { message: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
