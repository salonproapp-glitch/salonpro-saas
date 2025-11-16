'use client';
import BookingPanel from '@/components/BookingPanel';

export default function ReservarPage({ params }: { params: { id: string } }) {
  const negocioId = params.id;
  const clienteId = 'cliente-uuid-demo'; // reemplazar con cliente real del login
  return <BookingPanel negocioId={negocioId} clienteId={clienteId} />;
}
