import { useState, useEffect } from 'react';
import { X, Save, User } from 'lucide-react';
import { Trabajador, db } from '@/lib/supabase';

interface WorkerModalProps {
  visible: boolean;
  worker?: Trabajador | null;
  onClose: () => void;
  onSave: (worker: Trabajador) => void;
}

export default function WorkerModal({ visible, worker, onClose, onSave }: WorkerModalProps) {
  const [formData, setFormData] = useState({
    nombre: worker?.nombre || '',
    telefono: worker?.telefono || '',
    activo: worker?.activo ?? true,
  });
  const [loading, setLoading] = useState(false);
  const [futureAppointments, setFutureAppointments] = useState<any[]>([]);

  useEffect(() => {
    if (visible) {
      setFormData({
        nombre: worker?.nombre || '',
        telefono: worker?.telefono || '',
        activo: worker?.activo ?? true,
      });

      if (worker) loadFutureAppointments();
    }
  }, [visible, worker]);

  const loadFutureAppointments = async () => {
    if (!worker) return;
    try {
      const appointments = await db.getWorkerFutureAppointments(worker.id);
      setFutureAppointments(appointments);
    } catch (error) {
      console.error('Error loading future appointments:', error);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleBooleanChange = (field: string, value: boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const validateForm = () => {
    if (!formData.nombre.trim()) {
      alert('El nombre es obligatorio');
      return false;
    }
    return true;
  };

  const handleDelete = async () => {
    if (!worker) return;

    if (futureAppointments.length > 0) {
      const choice = confirm(
        `Este trabajador tiene ${futureAppointments.length} citas futuras. Presiona OK para eliminar, Cancel para cancelar citas.`
      );
      if (choice) {
        await deleteWorker();
      } else {
        await handleCancelAppointments();
      }
    } else {
      const confirmDelete = confirm('¿Estás seguro de que quieres eliminar este trabajador?');
      if (confirmDelete) await deleteWorker();
    }
  };

  const handleCancelAppointments = async () => {
    if (!worker) return;
    try {
      await db.cancelWorkerAppointments(worker.id);
      await deleteWorker();
    } catch (error) {
      console.error('Error canceling appointments:', error);
      alert('No se pudieron cancelar las citas');
    }
  };

  const deleteWorker = async () => {
    if (!worker) return;
    try {
      await db.deleteTrabajador(worker.id);
      onClose();
      onSave({} as Trabajador); // Trigger refresh
      alert('Trabajador eliminado');
    } catch (error) {
      console.error('Error deleting worker:', error);
      alert('No se pudo eliminar el trabajador');
    }
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      const workerData = {
        nombre: formData.nombre.trim(),
        telefono: formData.telefono.trim() || undefined,
        activo: formData.activo,
      };

      let savedWorker: Trabajador;

      if (worker) {
        savedWorker = await db.updateTrabajador(worker.id, workerData);
      } else {
        savedWorker = await db.createTrabajador(workerData);
      }

      onSave(savedWorker);
      onClose();
      alert(worker ? 'Trabajador actualizado' : 'Trabajador creado');
    } catch (error: any) {
      console.error('Error saving worker:', error);
      let errorMessage = 'No se pudo guardar el trabajador';

      if (error.message?.includes('Usuario no autenticado')) {
        errorMessage = 'Debes iniciar sesión para gestionar trabajadores';
      } else if (error.message?.includes('No se encontró el negocio')) {
        errorMessage = 'No se encontró tu negocio. Verifica tu registro.';
      } else if (error.message?.includes('violates row-level security policy')) {
        errorMessage = 'No tienes permisos para realizar esta acción';
      }

      alert(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (!visible) return null;

  return (
    <div className="fixed inset-0 bg-black/30 flex justify-center items-center z-50">
      <div className="bg-white w-full max-w-lg rounded-xl shadow-lg overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <button onClick={onClose} className="p-2">
            <X size={24} />
          </button>
          <h2 className="text-lg font-semibold text-gray-800 flex-1 text-center">
            {worker ? 'Editar Trabajador' : 'Nuevo Trabajador'}
          </h2>
          <div className="flex gap-2">
            {worker && (
              <button
                onClick={handleDelete}
                className="px-3 py-1 rounded-md bg-red-100 border border-red-300 text-red-600 font-semibold"
                disabled={loading}
              >
                Eliminar
              </button>
            )}
            <button
              onClick={handleSave}
              className={`flex items-center gap-2 px-4 py-1 rounded-md bg-blue-600 text-white font-semibold ${
                loading ? 'opacity-60 cursor-not-allowed' : ''
              }`}
              disabled={loading}
            >
              <Save size={18} />
              {loading ? 'Guardando...' : 'Guardar'}
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 max-h-[70vh] overflow-y-auto space-y-6">
          {/* Avatar */}
          <div className="flex flex-col items-center">
            <div className="w-20 h-20 rounded-full bg-blue-100 flex items-center justify-center mb-2">
              <User size={32} className="text-blue-600" />
            </div>
            <p className="text-gray-500 text-sm">Foto del trabajador</p>
          </div>

          {/* Nombre */}
          <div className="flex flex-col space-y-1">
            <label className="text-gray-800 font-semibold">Nombre completo *</label>
            <input
              type="text"
              className="border border-gray-300 rounded-lg px-4 py-2 text-gray-800"
              value={formData.nombre}
              onChange={(e) => handleInputChange('nombre', e.target.value)}
              placeholder="Ej: María García"
              disabled={loading}
            />
          </div>

          {/* Teléfono */}
          <div className="flex flex-col space-y-1">
            <label className="text-gray-800 font-semibold">Teléfono</label>
            <input
              type="tel"
              className="border border-gray-300 rounded-lg px-4 py-2 text-gray-800"
              value={formData.telefono}
              onChange={(e) => handleInputChange('telefono', e.target.value)}
              placeholder="Ej: +34 123 456 789"
              disabled={loading}
            />
          </div>

          {/* Activo */}
          <div className="flex items-center justify-between bg-white p-4 border border-gray-200 rounded-lg">
            <div>
              <label className="font-semibold text-gray-800">Trabajador activo</label>
              <p className="text-gray-500 text-sm">
                Los trabajadores inactivos no aparecen en las reservas
              </p>
            </div>
            <input
              type="checkbox"
              checked={formData.activo}
              onChange={(e) => handleBooleanChange('activo', e.target.checked)}
              disabled={loading}
              className="w-5 h-5 accent-blue-600"
            />
          </div>

          {/* Advertencia citas futuras */}
          {worker && futureAppointments.length > 0 && (
            <div className="bg-yellow-100 border-l-4 border-yellow-500 p-4 rounded-md">
              <p className="font-semibold text-yellow-800">⚠️ Citas futuras</p>
              <p className="text-yellow-800">
                Este trabajador tiene {futureAppointments.length} citas futuras programadas.
              </p>
              <p className="text-yellow-700 italic text-sm">
                Si lo eliminas o desactivas, considera reasignar o cancelar estas citas.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
