"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation"; // <-- AGREGADO
import { useAuth } from "@/src/contexts/AuthContext";
import Button from "@/src/components/button";
import { Notificaction } from "@/src/helpers/utils";

type TicketStatus = "open" | "in_progress" | "resolved" | "closed";
type TicketPriority = "low" | "medium" | "high";

interface Ticket {
  _id: string;
  title: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  createdAt: string;
}

export default function ClientTicketsPage() {
  const { user, loading, isAuthenticated } = useAuth();
  const router = useRouter(); // <-- AGREGADO

  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loadingTickets, setLoadingTickets] = useState(true);

  const [form, setForm] = useState({
    title: "",
    description: "",
    priority: "medium" as TicketPriority,
  });

  const [submitting, setSubmitting] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const fetchTickets = async () => {
    if (!user?.email) return;
    try {
      setLoadingTickets(true);
      const res = await axios.get("/api/tickets", {
        headers: {
          "x-user-email": user.email,
        },
      });
      setTickets(res.data.tickets || []);
    } catch (error) {
      console.error("Error al cargar tickets:", error);
      Notificaction("No se pudieron cargar los tickets", "error");
    } finally {
      setLoadingTickets(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.email) return;

    if (!form.title || !form.description) {
      Notificaction("Título y descripción son obligatorios", "warning");
      return;
    }

    try {
      setSubmitting(true);
      await axios.post(
        "/api/tickets",
        {
          title: form.title,
          description: form.description,
          priority: form.priority,
        },
        {
          headers: {
            "x-user-email": user.email,
          },
        }
      );

      Notificaction("Ticket creado correctamente", "success");
      setForm({ title: "", description: "", priority: "medium" });
      fetchTickets();
    } catch (error: any) {
      console.error("Error al crear ticket:", error);
      const msg =
        error?.response?.data?.message ||
        "No se pudo crear el ticket, intenta nuevamente.";
      Notificaction(msg, "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleViewDetail = (ticketId: string) => { // <-- AGREGADO
    router.push(`/client/tickets/${ticketId}`);
  };

  useEffect(() => {
    if (!loading && isAuthenticated) {
      fetchTickets();
    }
  }, [loading, isAuthenticated]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-200">
        Cargando sesión...
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-200">
        Debes iniciar sesión para ver tus tickets.
      </div>
    );
  }

  return (
    <div className="min-h-screen max-w-5xl mx-auto py-10 px-4 space-y-10">
      {/* Encabezado */}
      <header className="space-y-2">
        <h1 className="text-3xl font-bold">Mis tickets de soporte</h1>
        <p className="text-sm text-slate-300">
          Aquí puedes crear nuevos tickets y ver el estado de tus solicitudes.
        </p>
      </header>

      {/* Formulario de creación de ticket */}
      <section className="bg-slate-900/60 border border-slate-700 rounded-2xl p-6 space-y-4">
        <h2 className="text-xl font-semibold mb-2">Crear nuevo ticket</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            name="title"
            placeholder="Título del problema"
            value={form.title}
            onChange={handleChange}
            className="w-full p-3 rounded-lg bg-slate-900 border border-slate-600 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-green-500"
          />
          <textarea
            name="description"
            placeholder="Describe el problema con el mayor detalle posible"
            value={form.description}
            onChange={handleChange}
            rows={4}
            className="w-full p-3 rounded-lg bg-slate-900 border border-slate-600 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-green-500"
          />
          <div className="flex flex-col sm:flex-row gap-4 items-center">
            <select
              name="priority"
              value={form.priority}
              onChange={handleChange}
              className="w-full sm:w-48 p-3 rounded-lg bg-slate-900 border border-slate-600 text-white focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value="low">Baja</option>
              <option value="medium">Media</option>
              <option value="high">Alta</option>
            </select>

            <Button
              type="submit"
              variant="primary"
              size="md"
              className="w-full sm:w-auto"
              disabled={submitting}
            >
              {submitting ? "Creando..." : "Crear ticket"}
            </Button>
          </div>
        </form>
      </section>

      {/* Listado de tickets */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Listado de tickets</h2>

        {loadingTickets ? (
          <p className="text-slate-300">Cargando tickets...</p>
        ) : tickets.length === 0 ? (
          <p className="text-slate-400 text-sm">
            Aún no tienes tickets creados.
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {tickets.map((ticket) => (
              <article
                key={ticket._id}
                className="bg-slate-900/70 border border-slate-700 rounded-2xl p-4 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <h3 className="text-lg font-semibold">{ticket.title}</h3>
                  <p className="text-sm text-slate-300 line-clamp-3">
                    {ticket.description}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between text-xs">
                  <div className="flex gap-2">
                    {/* Badge de estado */}
                    <span
                      className="px-2 py-1 rounded-full text-[11px] uppercase tracking-wide bg-slate-800 border border-slate-600"
                    >
                      Estado: {ticket.status}
                    </span>
                    {/* Badge de prioridad */}
                    <span
                      className="px-2 py-1 rounded-full text-[11px] uppercase tracking-wide bg-slate-800 border border-slate-600"
                    >
                      Prioridad: {ticket.priority}
                    </span>
                  </div>
                  <span className="text-slate-400">
                    {new Date(ticket.createdAt).toLocaleDateString("es-CO")}
                  </span>
                </div>

                <div className="mt-3">
                  <Button
                    variant="outline"
                    size="sm"
                    fullWidth
                    onClick={() => handleViewDetail(ticket._id)} // <-- ACTUALIZADO
                  >
                    Ver detalle
                  </Button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}