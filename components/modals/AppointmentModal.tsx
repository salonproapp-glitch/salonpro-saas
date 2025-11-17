'use client';
import { useState, useEffect } from 'react';
import { X, User, Scissors, Calendar, Clock } from 'lucide-react';
import { Cita, Trabajador, Cliente, Servicio, db } from '@/lib/supabase';

interface AppointmentModalProps {
  visible: boolean;
  appointment?: Cita | null;
  selectedDate?: Date;
  selectedWorkerId?: string | number;
  onClose: () => void;
  onSave: (appointment: Cita) => void;
}

export default function AppointmentModal({
  visible,
  appointment,
  selectedDate,
  selectedWorkerId,
  onClose,
  onSave,
}: AppointmentModalProps) {
  const [formData, setFormData] = useState({
    trabajador_id: appointment?.trabajador_id || selectedWorkerId || '',
    cliente_id: appointment?.cliente_id || '',
    servicio_id: appointment?.servicio_id || '',
    fecha: appointment ? new Date(appointment.fecha) : selectedDate || new Date(),
    estado: appointment?.estado || 'pendiente' as const,
  });

  const [trabajadores, setTrabajadores] = useState<Trabajador[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [servicios, setServicios] = useState<Servicio[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) loadData();
  }, [visible]);

  const loadData = async () => {
    try {
      const [trabajadoresData, clientesData, serviciosData] = await Promise.all([
        db.getTrabajadores(),
        db.getClientes(),
        db.getServicios(),
      ]);
      setTrabajadores(trabajadoresData.filter(t => t.activo));
      setClientes(clientesData);
      setServicios(serviciosData.filter(s => s.activo));
    } catch (error: any) {
      console.error(error);
      window.alert(error.message || 'No se pudieron cargar los datos');
    }
  };

  const validateForm = () => {
    if (!formData.trabajador_id) { window.alert('Selecciona un trabajador'); return false; }
    if (!formData.cliente_id) { window.alert('Selecciona un cliente'); return false; }
    if (!formData.servicio_id) { window.alert('Selecciona un servicio'); return false; }
    return true;
  };

  const handleSave = async () => {
    if (!validateForm()) return;
    setLoading(true);
    try {
      const servicio = servicios.find(s => s.id === formData.servicio_id);
      if (!servicio) throw new Error('Servicio no encontrado');

      let businessId = appointment?.negocio_id || (await db.getNegocios())[0]?.id;
      if (!businessId) throw new Error('No se encontró el negocio');

      if (!appointment) {
        const isAvailable = await db.checkAvailability(formData.trabajador_id, formData.fecha, servicio.duracion);
        if (!isAvailable) {
          const alternatives = await db.getAlternativeSlots(formData.trabajador_id, formData.fecha, servicio.duracion);
          const texts = alternatives.map(d => d.toLocaleString('es-ES')).join('\n');
          window.alert(`Horario ocupado. Horarios alternativos:\n${texts}`);
          setLoading(false);
          return;
        }
      }

      const appointmentData = {
        negocio_id: businessId,
        trabajador_id: formData.trabajador_id,
        cliente_id: formData.cliente_id,
        servicio_id: formData.servicio_id,
        fecha: formData.fecha.toISOString(),
        duracion: servicio.duracion,
        estado: formData.estado,
        precio: servicio.precio,
      };

      const saved = appointment 
        ? await db.updateCita(appointment.id, appointmentData) 
        : await db.createCita(appointmentData);

      onSave(saved);
      onClose();
      window.alert(appointment ? 'Cita actualizada' : 'Cita creada');
    } catch (error: any) {
      console.error(error);
      window.alert('No se pudo guardar la cita');
    } finally {
      setLoading(false);
    }
  };

  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white w-full max-w-lg mx-4 rounded-lg shadow-lg overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-lg font-semibold">{appointment ? 'Editar Cita' : 'Nueva Cita'}</h2>
          <button onClick={onClose}><X size={24} /></button>
        </div>

        {/* Content */}
        <div className="p-4 space-y-4 max-h-[80vh] overflow-y-auto">
          {/* Trabajador */}
          <div>
            <label className="flex items-center gap-2 mb-1 font-semibold text-gray-700">
              <User size={16} /> Trabajador
            </label>
            <select
              className="w-full border rounded px-3 py-2"
              value={formData.trabajador_id}
              onChange={e => setFormData(prev => ({ ...prev, trabajador_id: e.target.value }))}
            >
              <option value="">Seleccionar trabajador...</option>
              {trabajadores.map(t => <option key={t.id} value={t.id}>{t.nombre}</option>)}
            </select>
          </div>

          {/* Cliente */}
          <div>
            <label className="flex items-center gap-2 mb-1 font-semibold text-gray-700">
              <User size={16} /> Cliente
            </label>
            <select
              className="w-full border rounded px-3 py-2"
              value={formData.cliente_id}
              onChange={e => setFormData(prev => ({ ...prev, cliente_id: e.target.value }))}
            >
              <option value="">Seleccionar cliente...</option>
              {clientes.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
            </select>
          </div>

          {/* Servicio */}
          <div>
            <label className="flex items-center gap-2 mb-1 font-semibold text-gray-700">
              <Scissors size={16} /> Servicio
            </label>
            <select
              className="w-full border rounded px-3 py-2"
              value={formData.servicio_id}
              onChange={e => setFormData(prev => ({ ...prev, servicio_id: e.target.value }))}
            >
              <option value="">Seleccionar servicio...</option>
              {servicios.map(s => (
                <option key={s.id} value={s.id}>
                  {`${s.nombre} (${s.duracion}min - ${s.precio}€)`}
                </option>
              ))}
            </select>
          </div>

          {/* Fecha y Hora */}
          <div>
            <label className="flex items-center gap-2 mb-1 font-semibold text-gray-700">
              <Calendar size={16} /> Fecha
            </label>
            <input
              type="date"
              className="w-full border rounded px-3 py-2"
              value={formData.fecha.toISOString().split('T')[0]}
              onChange={e => {
                const newDate = new Date(formData.fecha);
                const [year, month, day] = e.target.value.split('-').map(Number);
                newDate.setFullYear(year, month - 1, day);
                setFormData(prev => ({ ...prev, fecha: newDate }));
              }}
            />
            <label className="flex items-center gap-2 mt-2 mb-1 font-semibold text-gray-700">
              <Clock size={16} /> Hora
            </label>
            <input
              type="time"
              className="w-full border rounded px-3 py-2"
              value={formData.fecha.toTimeString().slice(0,5)}
              onChange={e => {
                const newDate = new Date(formData.fecha);
                const [hours, minutes] = e.target.value.split(':').map(Number);
                newDate.setHours(hours, minutes);
                setFormData(prev => ({ ...prev, fecha: newDate }));
              }}
            />
          </div>

          {/* Estado */}
          <div>
            <p className="font-semibold text-gray-700 mb-1">Estado</p>
            <div className="flex gap-2">
              {(['pendiente','confirmada','cancelada'] as const).map(e => (
                <button
                  key={e}
                  className={`flex-1 py-2 rounded border font-medium ${
                    formData.estado === e
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-gray-700 border-gray-300'
                  }`}
                  onClick={() => setFormData(prev => ({ ...prev, estado: e }))}
                >
                  {e.charAt(0).toUpperCase() + e.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t flex justify-end gap-2">
          <button
            className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300"
            onClick={onClose}
            disabled={loading}
          >
            Cancelar
          </button>
          <button
            className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700"
            onClick={handleSave}
            disabled={loading}
          >
            {loading ? 'Guardando...' : 'Guardar'}
          </button>
        </div>
      </div>
    </div>
  );
}
