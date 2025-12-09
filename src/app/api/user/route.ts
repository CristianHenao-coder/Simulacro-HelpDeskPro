// src/app/api/user/route.ts
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";

import dbConnect from "@/src/lib/db";
import User from "@/src/models/User";
import { registerSchema } from "@/src/schema/auth.schema";
import * as yup from "yup";

export async function POST(request: Request) {
  try {
    await dbConnect();

    const body = await request.json();
    const { cedula, name, email, password, role } = body;

    // 1) Validar con Yup (por seguridad extra en el backend)
    await registerSchema.validate(
      { cedula, name, email, password, role },
      { abortEarly: false }
    );

    // 2) Verificar si ya existe usuario con esa cédula o email
    const existing = await User.findOne({
      $or: [{ email }, { cedula }],
    }).lean();

    if (existing) {
      return NextResponse.json(
        { message: "Ya existe un usuario con esa cédula o correo" },
        { status: 409 }
      );
    }

    // 3) Hashear contraseña
    const hashedPassword = await bcrypt.hash(password, 10);

    // 4) Crear usuario en Mongo
    const newUser = await User.create({
      cedula,
      name,
      email,
      password: hashedPassword,
      role: role || "client", // por si acaso
      isActive: true,
    });

    // Ocultar password en la respuesta
    const userSafe = {
      _id: newUser._id,
      cedula: newUser.cedula,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      isActive: newUser.isActive,
      createdAt: newUser.createdAt,
    };

    return NextResponse.json(
      {
        message: "Usuario creado correctamente",
        user: userSafe,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Error en POST /api/user:", error);

    // Errores de Yup
    if (error instanceof yup.ValidationError) {
      return NextResponse.json(
        { message: "Error de validación", errors: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { message: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
