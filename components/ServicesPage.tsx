'use client';

import { useEffect, useState } from 'react';
import { db, Servicio } from '@/lib/supabase';

interface ServicesPageProps {
  negocioId?: string;
}

export default function ServicesPage({ negocioId }: ServicesPageProps) {
  const [services, setServices] = useState<Servicio[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadServices();
  }, []);

  const loadServices = async () => {
    try {
      setLoading(true);
      const data = await db.getServicios(negocioId);
      setServices(data);
    } catch (error: any) {
      console.error('Error loading services:', error);
      alert('No se pudieron cargar los servicios');
    } finally {
      setLoading(false);
    }
  };

  const formatDuration = (minutes: number) => {
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const remaining = minutes % 60;
    return remaining > 0 ? `${hours}h ${remaining}m` : `${hours}h`;
  };

  if (loading) return <p className="text-center mt-8">Cargando servicios...</p>;

  if (services.length === 0)
    return (
      <div className="flex flex-col items-center mt-16 gap-4">
        <h2 className="text-2xl font-bold">No hay servicios configurados</h2>
        <p className="text-gray-500">Añade servicios para que los clientes puedan hacer reservas</p>
        <button className="px-6 py-2 bg-blue-600 text-white rounded">Añadir primer servicio</button>
      </div>
    );

  return (
    <div className="grid gap-4 p-6 md:grid-cols-2 lg:grid-cols-3">
      {services.map(service => (
        <div key={service.id} className="bg-white rounded-xl p-4 shadow-md">
          <div className="flex items-center mb-4 gap-3">
            <div className="w-10 h-10 flex items-center justify-center bg-blue-100 rounded-full">
              ✂️
            </div>
            <div>
              <h3 className="text-lg font-semibold">{service.nombre}</h3>
              <div className="flex gap-4 text-gray-500 text-sm">
                <span>⏱ {formatDuration(service.duracion)}</span>
                <span>💰 {service.precio}€</span>
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <button className="flex-1 py-1 bg-gray-100 rounded text-blue-600">Editar</button>
            <button className="flex-1 py-1 bg-red-100 rounded text-red-600">Eliminar</button>
          </div>
        </div>
      ))}
    </div>
  );
}
