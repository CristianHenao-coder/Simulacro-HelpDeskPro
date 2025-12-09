"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authService } from "@/src/services/auth";
import { signIn } from "next-auth/react";
import { Notificaction } from "@/src/helpers/utils";
import Button from "@/src/components/button";
import { registerSchema } from "@/src/schema/auth.schema";
import * as yup from "yup";

export default function RegisterPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    cedula: "",
    name: "",
    email: "",
    password: "",
    role: "client", // todos los que se registran desde aquí son clientes
  });

  const [errors, setErrors] = useState<string[]>([]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors([]);

    try {
      console.log("VALIDANDO FORM >>>", form);

      // 1. Validar con Yup
      await registerSchema.validate(form, { abortEarly: false });

      console.log("VALIDATION OK, SENDING TO /api/user");

      // 2. Enviar al backend
      await authService.register(form);

      Notificaction("Usuario registrado correctamente", "success");

      setTimeout(() => {
        router.push("/login");
      }, 1000);
    } catch (err: any) {
      console.log("ERROR EN REGISTER >>>", err);

      // Errores de validación del frontend (Yup)
      if (err instanceof yup.ValidationError) {
        const msgs = err.errors as string[];
        setErrors(msgs);
        Notificaction("Revisa los datos del formulario", "error");
        return;
      }

      // Errores del backend (/api/user)
      const msg =
        err?.response?.data?.message ||
        "Ocurrió un error al registrar el usuario.";
      setErrors([msg]);
      Notificaction(msg, "error");
    }
  };

  const handleGoogleLogin = async () => {
    await signIn("google", { callbackUrl: "/" });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-black via-slate-900 to-black text-white">
      <div className="bg-white/10 backdrop-blur-md p-10 rounded-2xl shadow-2xl w-full max-w-md border border-white/20">
        <h2 className="text-3xl font-bold text-center mb-6 text-white tracking-wide">
          Crear cuenta
        </h2>
        <p className="text-center text-slate-300 text-sm mb-6">
          Regístrate como cliente para crear y seguir tus tickets de soporte.
        </p>

        {/* Formulario */}
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          <input
            name="cedula"
            placeholder="Cédula"
            onChange={handleChange}
            className="w-full p-3 rounded-lg bg-white/10 border border-gray-500 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500"
          />

          <input
            name="name"
            placeholder="Nombre completo"
            onChange={handleChange}
            className="w-full p-3 rounded-lg bg-white/10 border border-gray-500 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500"
          />

          <input
            name="email"
            type="email"
            placeholder="Correo electrónico"
            onChange={handleChange}
            className="w-full p-3 rounded-lg bg-white/10 border border-gray-500 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500"
          />

          <input
            name="password"
            type="password"
            placeholder="Contraseña"
            onChange={handleChange}
            className="w-full p-3 rounded-lg bg-white/10 border border-gray-500 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500"
          />

          {/* Errores de Yup / backend */}
          {errors.length > 0 && (
            <div className="space-y-1 bg-red-900/30 border border-red-500/50 p-2 rounded-md text-sm text-red-300">
              {errors.map((err, idx) => (
                <p key={idx}>• {err}</p>
              ))}
            </div>
          )}

          <Button type="submit" variant="primary" fullWidth className="mt-2">
            Registrarme
          </Button>
        </form>

        {/* Divider line */}
        <div className="flex items-center my-6">
          <hr className="flex-grow border-gray-600" />
          <span className="px-2 text-gray-400 text-sm">o continuar con</span>
          <hr className="flex-grow border-gray-600" />
        </div>

        {/* Google button */}
        <Button
          type="button"
          variant="outline"
          fullWidth
          onClick={handleGoogleLogin}
          className="flex items-center justify-center gap-3"
        >
          <img
            src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
            className="w-5 h-5"
            alt="Google"
          />
          Google
        </Button>

        <p className="text-sm text-center mt-6 text-gray-300">
          ¿Ya tienes cuenta?{" "}
          <span
            onClick={() => router.push("/login")}
            className="text-green-400 hover:text-green-500 cursor-pointer font-semibold"
          >
            Inicia sesión
          </span>
        </p>
      </div>
    </div>
  );
}
