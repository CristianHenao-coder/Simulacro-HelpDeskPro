// app/api/login/route.ts
import { NextResponse } from "next/server";
import * as yup from "yup";
import bcrypt from "bcryptjs";

import User from "@/src/models/User";
import dbConnect from "@/src/lib/db";
import { loginSchema } from "@/src/schema/auth.schema";
import type { IUser } from "@/src/interfaces/interfaces";

export async function POST(request: Request) {
  try {
    await dbConnect();

    const body = await request.json();
    const { email, password } = await loginSchema.validate(body, {
      abortEarly: false,
    });

    const user = await User.findOne({ email }).lean<IUser>();

    if (!user) {
      return NextResponse.json(
        { message: "El usuario no existe" },
        { status: 404 }
      );
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return NextResponse.json(
        { message: "Contraseña incorrecta" },
        { status: 400 }
      );
    }

    // ocultar password
    const { password: _password, ...userSafe } = user;

    return NextResponse.json(
      { message: "Login exitoso", user: userSafe },
      { status: 200 }
    );
  } catch (error) {
    if (error instanceof yup.ValidationError) {
      return NextResponse.json(
        { message: "Datos inválidos", errors: error.errors },
        { status: 400 }
      );
    }

    if (error instanceof Error) {
      return NextResponse.json(
        { message: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { message: "Error desconocido" },
      { status: 500 }
    );
  }
}
