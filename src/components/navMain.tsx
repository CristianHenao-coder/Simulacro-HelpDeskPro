// src/components/navMain.tsx
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/src/contexts/AuthContext";

export default function NavMain() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuth();

  const isActive = (href: string) =>
    pathname === href ? "text-green-400" : "text-slate-200";

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <nav className="bg-slate-950 border-b border-slate-800">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
        {/* Brand */}
        <div
          className="flex items-center gap-2 cursor-pointer"
          onClick={() => router.push("/")}
        >
          <div className="h-8 w-8 rounded-lg bg-green-500 flex items-center justify-center text-xs font-bold text-slate-950">
            HD
          </div>
          <div>
            <p className="font-semibold text-slate-50 leading-tight">
              HelpDeskPro
            </p>
            <p className="text-[11px] text-slate-400 leading-tight">
              Soporte técnico centralizado
            </p>
          </div>
        </div>

        {/* Links + acciones */}
        <div className="flex items-center gap-3">
          {/* Links principales */}
          <div className="hidden sm:flex items-center gap-4 text-sm">
            <Link
              href="/"
              className={`${isActive(
                "/"
              )} hover:text-green-400 transition-colors`}
            >
              Inicio
            </Link>

            {isAuthenticated && user?.role === "client" && (
              <Link
                href="/client/tickets"
                className={`${isActive(
                  "/client/tickets"
                )} hover:text-green-400 transition-colors`}
              >
                Mis tickets
              </Link>
            )}

            {isAuthenticated && user?.role === "agent" && (
              <Link
                href="/agent/dashboard"
                className={`${isActive(
                  "/agent/dashboard"
                )} hover:text-green-400 transition-colors`}
              >
                Dashboard agente
              </Link>
            )}
          </div>

          {/* Zona de usuario */}
          {!isAuthenticated || !user ? (
            <div className="flex items-center gap-2 text-sm">
              <button
                onClick={() => router.push("/login")}
                className="px-3 py-1.5 rounded-lg border border-slate-600 text-slate-200 hover:border-green-500 hover:text-green-400 transition-colors text-xs sm:text-sm"
              >
                Iniciar sesión
              </button>
              <button
                onClick={() => router.push("/register")}
                className="px-3 py-1.5 rounded-lg bg-green-500 text-slate-950 font-semibold hover:bg-green-600 transition-colors text-xs sm:text-sm"
              >
                Registrarme
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <div className="hidden sm:flex flex-col items-end text-xs">
                <span className="text-slate-300">
                  Hola, <span className="font-semibold">{user.name}</span>
                </span>
                <span className="text-slate-500 capitalize">
                  Rol: {user.role === "agent" ? "Agente" : "Cliente"}
                </span>
              </div>

              <button
                onClick={() =>
                  router.push(
                    user.role === "agent"
                      ? "/agent/dashboard"
                      : "/client/tickets"
                  )
                }
                className="px-3 py-1.5 rounded-lg bg-slate-800 text-xs sm:text-sm text-slate-100 hover:bg-slate-700 transition-colors"
              >
                Ir a mi panel
              </button>

              <button
                onClick={handleLogout}
                className="px-3 py-1.5 rounded-lg border border-red-500/70 text-xs sm:text-sm text-red-300 hover:bg-red-500/10 transition-colors"
              >
                Cerrar sesión
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
