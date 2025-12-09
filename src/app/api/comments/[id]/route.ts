// app/api/comments/[id]/route.ts

import { NextResponse } from "next/server";
import dbConnect from "@/src/lib/db";
import Comment from "@/src/models/Comment";
import User from "@/src/models/User";

type Props = {
  params: Promise<{ id: string }>;
};

export async function DELETE(request: Request, { params }: Props) {
  try {
    await dbConnect();

    const { id: commentId } = await params;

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

    // Solo admin o agent pueden eliminar comentarios
    if (user.role !== "admin" && user.role !== "agent") {
      return NextResponse.json(
        { message: "No autorizado para eliminar comentarios" },
        { status: 403 }
      );
    }

    const deleted = await Comment.findByIdAndDelete(commentId);

    if (!deleted) {
      return NextResponse.json(
        { message: "Comentario no encontrado" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Comentario eliminado correctamente" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error en DELETE /api/comments/[id]:", error);
    return NextResponse.json(
      { message: "Error interno del servidor" },
      { status: 500 }
    );
  }
}