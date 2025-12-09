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
}

interface Comment {
  _id: string;
  message: string;
  createdAt: string;
  // podrías luego popular author si quieres mostrar nombre
}

export default function TicketDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const { user, loading, isAuthenticated } = useAuth();
  const router = useRouter();

  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [commentText, setCommentText] = useState("");
  const [sendingComment, setSendingComment] = useState(false);

  const ticketId = params.id;

  const fetchTicketAndComments = async () => {
    if (!user?.email) return;
    try {
      setLoadingData(true);

      // 1. Ticket
      const ticketRes = await axios.get(`/api/tickets/${ticketId}`, {
        headers: {
          "x-user-email": user.email,
        },
      });

      setTicket(ticketRes.data.ticket);

      // 2. Comments
      const commentsRes = await axios.get(`/api/comments?ticketId=${ticketId}`);
      setComments(commentsRes.data.comments || []);
    } catch (error: any) {
      console.error("Error cargando detalle de ticket:", error);
      const msg =
        error?.response?.data?.message ||
        "No se pudo cargar el detalle del ticket.";
      Notificaction(msg, "error");
    } finally {
      setLoadingData(false);
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.email) return;

    if (!commentText.trim()) {
      Notificaction("El comentario no puede estar vacío", "warning");
      return;
    }

    try {
      setSendingComment(true);
      await axios.post(
        "/api/comments",
        {
          ticketId,
          message: commentText.trim(),
        },
        {
          headers: {
            "x-user-email": user.email,
          },
        }
      );

      setCommentText("");
      Notificaction("Comentario agregado", "success");
      fetchTicketAndComments();
    } catch (error: any) {
      console.error("Error al agregar comentario:", error);
      const msg =
        error?.response?.data?.message ||
        "No se pudo agregar el comentario.";
      Notificaction(msg, "error");
    } finally {
      setSendingComment(false);
    }
  };

  useEffect(() => {
    if (!loading && isAuthenticated) {
      fetchTicketAndComments();
    }
  }, [loading, isAuthenticated, ticketId]);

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
        Debes iniciar sesión para ver este ticket.
      </div>
    );
  }

  if (loadingData) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-200">
        Cargando ticket...
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-slate-200 gap-4">
        <p>No se encontró el ticket.</p>
        <Button variant="outline" onClick={() => router.push("/client/tickets")}>
          Volver a mis tickets
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen max-w-4xl mx-auto py-10 px-4 space-y-8">
      {/* Header */}
      <header className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">{ticket.title}</h1>
          <p className="text-sm text-slate-300 mt-1">
            Creado el{" "}
            {new Date(ticket.createdAt).toLocaleString("es-CO", {
              dateStyle: "short",
              timeStyle: "short",
            })}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => router.push("/client/tickets")}>
          Volver
        </Button>
      </header>

      {/* Info principal */}
      <section className="bg-slate-900/70 border border-slate-700 rounded-2xl p-5 space-y-4">
        <div>
          <h2 className="text-sm font-semibold text-slate-400 uppercase mb-1">
            Descripción
          </h2>
          <p className="text-slate-100 whitespace-pre-line">
            {ticket.description}
          </p>
        </div>

        <div className="flex flex-wrap gap-3 text-xs">
          <span className="px-2 py-1 rounded-full bg-slate-800 border border-slate-600 uppercase tracking-wide">
            Estado: {ticket.status}
          </span>
          <span className="px-2 py-1 rounded-full bg-slate-800 border border-slate-600 uppercase tracking-wide">
            Prioridad: {ticket.priority}
          </span>
        </div>
      </section>

      {/* Comentarios */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Comentarios</h2>

        {comments.length === 0 ? (
          <p className="text-sm text-slate-400">
            Aún no hay comentarios en este ticket.
          </p>
        ) : (
          <div className="space-y-3">
            {comments.map((c) => (
              <div
                key={c._id}
                className="bg-slate-900/70 border border-slate-700 rounded-xl p-3"
              >
                <p className="text-sm text-slate-100">{c.message}</p>
                <p className="text-[11px] text-slate-400 mt-1">
                  {new Date(c.createdAt).toLocaleString("es-CO", {
                    dateStyle: "short",
                    timeStyle: "short",
                  })}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Form nuevo comentario */}
        <form onSubmit={handleAddComment} className="space-y-3 mt-4">
          <textarea
            placeholder="Escribe un comentario o agrega más información sobre tu problema..."
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            rows={3}
            className="w-full p-3 rounded-lg bg-slate-900 border border-slate-600 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-green-500"
          />
          <div className="flex justify-end">
            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={sendingComment}
            >
              {sendingComment ? "Enviando..." : "Agregar comentario"}
            </Button>
          </div>
        </form>
      </section>
    </div>
  );
}
