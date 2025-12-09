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
}

export default function TicketDetailPageClient({
  ticketId,
}: {
  ticketId: string;
}) {
  const { user, loading, isAuthenticated } = useAuth();
  const router = useRouter();

  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [newComment, setNewComment] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);
  const [deletingCommentId, setDeletingCommentId] = useState<string | null>(null);

  const fetchTicketAndComments = async () => {
    console.log("Intentando cargar ticket con ID:", ticketId);
    console.log("Usuario autenticado:", user?.email);

    if (!ticketId || !user?.email) {
      console.log("Early return: ticketId o user.email faltante");
      return;
    }

    try {
      setLoadingData(true);
      console.log("Haciendo petición a API...");

      // 1. Ticket
      const ticketRes = await axios.get(`/api/tickets/${ticketId}`, {
        headers: {
          "x-user-email": user.email,
        },
      });

      console.log("Respuesta del ticket:", ticketRes.data);
      setTicket(ticketRes.data.ticket);

      // 2. Comments
      const commentsRes = await axios.get(`/api/comments?ticketId=${ticketId}`);
      console.log("Respuesta de comentarios:", commentsRes.data);
      setComments(commentsRes.data.comments || []);
    } catch (error) {
      console.error("Error cargando detalle de ticket:", error);
      const msg =
        (error as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "No se pudo cargar el detalle del ticket.";
      Notificaction(msg, "error");
    } finally {
      setLoadingData(false);
    }
  };

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!newComment.trim()) {
      Notificaction("El comentario no puede estar vacío", "warning");
      return;
    }

    if (!user?.email) return;

    try {
      setSubmittingComment(true);

      const res = await axios.post(
        "/api/comments",
        {
          ticketId,
          message: newComment.trim(),
        },
        {
          headers: {
            "x-user-email": user.email,
          },
        }
      );

      setComments((prev) => [...prev, res.data.comment]);
      setNewComment("");
      Notificaction("Comentario agregado", "success");
    } catch (error) {
      console.error("Error al enviar comentario:", error);
      Notificaction("No se pudo agregar el comentario", "error");
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!user?.email) return;

    const confirmed = window.confirm("¿Estás seguro de eliminar este comentario?");
    if (!confirmed) return;

    try {
      setDeletingCommentId(commentId);

      await axios.delete(`/api/comments/${commentId}`, {
        headers: {
          "x-user-email": user.email,
        },
      });

      setComments((prev) => prev.filter((c) => c._id !== commentId));
      Notificaction("Comentario eliminado", "success");
    } catch (error) {
      console.error("Error al eliminar comentario:", error);
      Notificaction("No se pudo eliminar el comentario", "error");
    } finally {
      setDeletingCommentId(null);
    }
  };

  useEffect(() => {
    if (!loading && isAuthenticated && ticketId) {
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
          <p className="text-slate-100 whitespace-pre-line">{ticket.description}</p>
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
          <p className="text-sm text-slate-400">Aún no hay comentarios en este ticket.</p>
        ) : (
          <div className="space-y-3">
            {comments.map((c) => (
              <div key={c._id} className="bg-slate-900/70 border border-slate-700 rounded-xl p-3">
                <div className="flex justify-between items-start gap-2">
                  <p className="text-sm text-slate-100 flex-1">{c.message}</p>

                  {/* Botón eliminar - solo para admin/agent */}
                  {(user?.role === "admin" || user?.role === "agent") && (
                    <button
                      onClick={() => handleDeleteComment(c._id)}
                      disabled={deletingCommentId === c._id}
                      className="text-red-400 hover:text-red-300 text-xs px-2 py-1 rounded hover:bg-red-900/30 transition-colors disabled:opacity-50"
                    >
                      {deletingCommentId === c._id ? "..." : "Eliminar"}
                    </button>
                  )}
                </div>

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

        {/* Formulario para agregar comentario */}
        <form onSubmit={handleSubmitComment} className="space-y-3 mt-4">
          <textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Escribe tu comentario aquí..."
            rows={3}
            className="w-full p-3 rounded-lg bg-slate-800 border border-slate-600 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-green-500 resize-none"
          />
          <div className="flex justify-end">
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={submittingComment || !newComment.trim()}
            >
              {submittingComment ? "Enviando..." : "Enviar comentario"}
            </Button>
          </div>
        </form>
      </section>
    </div>
  );
}
