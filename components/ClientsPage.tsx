'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import "@/styles/web.css"; // tus estilos web
import { User, Phone, Mail, Calendar, Edit, Trash2, Plus } from 'lucide-react';

interface Cliente {
  id: string;
  nombre: string;
  telefono?: string;
  email?: string;
}

interface ClientWithHistory extends Cliente {
  lastAppointments: string[];
}

interface ClientsPageProps {
  onAddClient?: () => void;
}

export default function ClientsPage({ onAddClient }: ClientsPageProps) {
  const [clients, setClients] = useState<ClientWithHistory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadClients();
  }, []);

  const loadClients = async () => {
    setLoading(true);
    try {
      const { data: clientsData, error } = await supabase.from('clientes').select('*');
      if (error) throw error;

      // Agregar historial de citas
      const clientsWithHistory: ClientWithHistory[] = await Promise.all(
        clientsData.map(async (client: Cliente) => {
          const { data: citas, error } = await supabase
            .from('citas')
            .select('servicio:nombre,fecha')
            .eq('cliente_id', client.id)
            .order('fecha', { ascending: false })
            .limit(3);

          const lastAppointments = error ? [] : (citas || []).map((c: any) => `${c.servicio} - ${new Date(c.fecha).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })}`);

          return { ...client, lastAppointments };
        })
      );

      setClients(clientsWithHistory);
    } catch (error) {
      console.error(error);
      alert('Error cargando clientes');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClient = async (clientId: string) => {
    if (!confirm('¿Deseas eliminar este cliente?')) return;
    const { error } = await supabase.from('clientes').delete().eq('id', clientId);
    if (error) return alert('Error eliminando cliente');
    setClients(prev => prev.filter(c => c.id !== clientId));
  };

  return (
    <div className="container">
      <h1 className="text-3xl font-semibold mb-6">Clientes</h1>

      {loading ? (
        <p>Cargando clientes...</p>
      ) : clients.length === 0 ? (
        <p>No hay clientes registrados.</p>
      ) : (
        <div className="grid gap-4">
          {clients.map(client => (
            <div key={client.id} className="card p-4 shadow rounded-md bg-white">
              <div className="flex justify-between items-center mb-2">
                <div className="flex items-center gap-2">
                  <User size={24} />
                  <span className="font-medium">{client.nombre}</span>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handleDeleteClient(client.id)}>
                    <Trash2 size={16} color="#ef4444" />
                  </button>
                  {/* Editar se puede agregar modal más adelante */}
                </div>
              </div>

              <div className="text-sm text-gray-600 mb-2">
                {client.telefono && <div><Phone size={12} /> {client.telefono}</div>}
                {client.email && <div><Mail size={12} /> {client.email}</div>}
              </div>

              <div className="text-sm text-gray-500">
                {client.lastAppointments.length > 0 ? (
                  client.lastAppointments.map((a, i) => <div key={i}>• {a}</div>)
                ) : (
                  <div>Sin citas registradas</div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
