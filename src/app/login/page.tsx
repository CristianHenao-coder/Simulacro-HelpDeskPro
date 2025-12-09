"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authService } from "@/src/services/auth";
import { useAuth } from "@/src/contexts/AuthContext";
import type { AuthUser } from "@/src/contexts/AuthContext";
import Button from "@/src/components/button";

interface LoginResponse {
  message: string;
  user: AuthUser;
}

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();

  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      const data: LoginResponse = await authService.login(form);
      const user = data.user;

      // Guarda el usuario en el contexto
      login(user);

      // Redirección según rol
      if (user.role === "agent") {
        router.push("/agent/dashboard");
      } else {
        router.push("/client/tickets");
      }
    } catch (err: any) {
      let message = "Ocurrió un error al iniciar sesión";

      if (err?.response?.data?.message) {
        message = err.response.data.message;
      }

      setError(message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-black via-gray-900 to-black text-white">
      <div className="bg-white/10 backdrop-blur-md p-10 rounded-2xl shadow-2xl w-full max-w-md border border-white/20">
        <h2 className="text-3xl font-bold text-center mb-2 text-white tracking-wide">
          Iniciar sesión
        </h2>
        <p className="text-center text-gray-300 mb-6 text-sm">
          Ingresa tus credenciales para acceder a HelpDeskPro
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input
            name="email"
            type="email"
            placeholder="Correo electrónico"
            value={form.email}
            onChange={handleChange}
            className="w-full p-3 rounded-lg bg-white/10 border border-gray-500 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500"
            required
          />
          <input
            name="password"
            type="password"
            placeholder="Contraseña"
            value={form.password}
            onChange={handleChange}
            className="w-full p-3 rounded-lg bg-white/10 border border-gray-500 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500"
            required
          />

          {error && (
            <p className="text-red-400 text-sm text-center bg-red-900/30 p-2 rounded-md">
              {error}
            </p>
          )}

          <Button type="submit" variant="primary" fullWidth className="mt-2">
            Entrar
          </Button>
        </form>

        <p className="text-sm text-center mt-6 text-gray-300">
          ¿No tienes cuenta?{" "}
          <span
            onClick={() => router.push("/register")}
            className="text-green-400 hover:text-green-500 cursor-pointer font-semibold"
          >
            Regístrate
          </span>
        </p>
      </div>
    </div>
  );
}
