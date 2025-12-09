

import TicketDetailPageClient from "./TicketDetailPageClient";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function TicketDetailPage({ params }: Props) {
  const { id } = await params;

  // Pasamos el ID al componente cliente que tiene toda la UI
  return <TicketDetailPageClient ticketId={id} />;
}