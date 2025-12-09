"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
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
  // opcional si luego quieres mostrar nombre del cliente
  createdBy?: string;
  assignedTo?: string;
}

export default function AgentDashboardPage() {
  const { user, loading, isAuthenticated } = useAuth();
  const router = useRouter();

  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loadingTickets, setLoadingTickets] = useState(true);

  const [statusFilter, setStatusFilter] = useState<string>("");
  const [priorityFilter, setPriorityFilter] = useState<string>("");

  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchTickets = async () => {
    if (!user?.email) return;
    try {
      setLoadingTickets(true);
      const res = await axios.get("/api/tickets", {
        params: {
          status: statusFilter || undefined,
          priority: priorityFilter || undefined,
        },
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

  const handleStatusChange = async (ticketId: string, newStatus: TicketStatus) => {
    if (!user?.email) return;
    try {
      setUpdatingId(ticketId);
      await axios.put(
        "/api/tickets",
        { ticketId, status: newStatus },
        {
          headers: {
            "x-user-email": user.email,
          },
        }
      );
      Notificaction("Estado del ticket actualizado", "success");
      fetchTickets();
    } catch (error: any) {
      console.error("Error al actualizar ticket:", error);
      const msg =
        error?.response?.data?.message ||
        "No se pudo actualizar el ticket.";
      Notificaction(msg, "error");
    } finally {
      setUpdatingId(null);
    }
  };

  useEffect(() => {
    if (!loading && isAuthenticated && user?.role === "agent") {
      fetchTickets();
    }
  }, [loading, isAuthenticated, statusFilter, priorityFilter]);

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
        Debes iniciar sesión como agente para ver el dashboard.
      </div>
    );
  }

  if (user.role !== "agent") {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-slate-200 gap-4">
        <p>No tienes permisos para acceder al panel de agente.</p>
        <Button variant="outline" onClick={() => router.push("/client/tickets")}>
          Ir a mis tickets
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen max-w-6xl mx-auto py-10 px-4 space-y-8">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Dashboard de agente</h1>
          <p className="text-sm text-slate-300 mt-1">
            Gestiona los tickets de soporte, filtra por estado y prioridad, y actualiza su progreso.
          </p>
        </div>
      </header>

      {/* Filtros */}
      <section className="bg-slate-900/70 border border-slate-700 rounded-2xl p-4 flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="flex flex-wrap gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-600 text-sm text-white focus:outline-none focus:ring-2 focus:ring-green-500"
          >
            <option value="">Todos los estados</option>
            <option value="open">Abierto</option>
            <option value="in_progress">En progreso</option>
            <option value="resolved">Resuelto</option>
            <option value="closed">Cerrado</option>
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-600 text-sm text-white focus:outline-none focus:ring-2 focus:ring-green-500"
          >
            <option value="">Todas las prioridades</option>
            <option value="low">Baja</option>
            <option value="medium">Media</option>
            <option value="high">Alta</option>
          </select>
        </div>
      </section>

      {/* Listado de tickets */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Tickets asignables</h2>

        {loadingTickets ? (
          <p className="text-slate-300">Cargando tickets...</p>
        ) : tickets.length === 0 ? (
          <p className="text-slate-400 text-sm">
            No hay tickets que coincidan con los filtros actuales.
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {tickets.map((ticket) => (
              <article
                key={ticket._id}
                className="bg-slate-900/70 border border-slate-700 rounded-2xl p-4 flex flex-col gap-3"
              >
                <div className="space-y-1">
                  <h3 className="text-lg font-semibold">{ticket.title}</h3>
                  <p className="text-sm text-slate-300 line-clamp-3">
                    {ticket.description}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap gap-2">
                    <span className="px-2 py-1 rounded-full text-[11px] uppercase tracking-wide bg-slate-800 border border-slate-600">
                      Estado: {ticket.status}
                    </span>
                    <span className="px-2 py-1 rounded-full text-[11px] uppercase tracking-wide bg-slate-800 border border-slate-600">
                      Prioridad: {ticket.priority}
                    </span>
                  </div>
                  <span className="text-slate-400">
                    {new Date(ticket.createdAt).toLocaleDateString("es-CO")}
                  </span>
                </div>

                {/* Controles de estado */}
                <div className="flex flex-col gap-2 mt-2">
                  <div className="flex gap-2">
                    <select
                      value={ticket.status}
                      onChange={(e) =>
                        handleStatusChange(ticket._id, e.target.value as TicketStatus)
                      }
                      className="flex-1 px-3 py-2 rounded-lg bg-slate-900 border border-slate-600 text-xs text-white focus:outline-none focus:ring-2 focus:ring-green-500"
                      disabled={updatingId === ticket._id}
                    >
                      <option value="open">Abierto</option>
                      <option value="in_progress">En progreso</option>
                      <option value="resolved">Resuelto</option>
                      <option value="closed">Cerrado</option>
                    </select>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() =>
                        router.push(`/client/tickets/${ticket._id}`)
                      }
                    >
                      Ver detalle / comentarios
                    </Button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
