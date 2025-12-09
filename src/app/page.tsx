// src/app/page.tsx
import Link from "next/link";

export default function HomePage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-16 space-y-12">
      {/* HERO */}
      <section className="text-center space-y-4">
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">
          HelpDeskPro
        </h1>
        <p className="text-slate-300 text-sm md:text-base max-w-2xl mx-auto">
          Plataforma interna para gestionar tickets de soporte técnico. Centraliza
          solicitudes, estados y tiempos de respuesta entre clientes y agentes.
        </p>

        
      </section>

      {/* CARDS EXPLICATIVAS */}
      <section className="grid gap-6 md:grid-cols-3 text-sm">
        <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-4 space-y-2">
          <h2 className="font-semibold text-slate-50">
            Centraliza tus tickets
          </h2>
          <p className="text-slate-300 text-xs">
            Registra todas las solicitudes en un solo lugar. Evita perder
            correos, chats o mensajes sueltos.
          </p>
        </div>

        <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-4 space-y-2">
          <h2 className="font-semibold text-slate-50">
            Roles y paneles separados
          </h2>
          <p className="text-slate-300 text-xs">
            Los clientes crean y siguen sus tickets. Los agentes gestionan el
            dashboard con filtros, estados y respuestas.
          </p>
        </div>

        <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-4 space-y-2">
          <h2 className="font-semibold text-slate-50">
            Correos y recordatorios
          </h2>
          <p className="text-slate-300 text-xs">
            Notificación por correo al crear tickets y job de recordatorios para
            tickets sin respuesta en el tiempo esperado.
          </p>
        </div>
      </section>
    </div>
  );
}
