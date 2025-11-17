import { useState, useEffect } from 'react';
import { X, Save, Scissors } from 'lucide-react';
import { Servicio, db } from '@/lib/supabase';

interface ServiceModalProps {
  visible: boolean;
  service?: Servicio | null;
  onClose: () => void;
  onSave: (service: Servicio) => void;
}

export default function ServiceModal({ visible, service, onClose, onSave }: ServiceModalProps) {
  const [formData, setFormData] = useState({
    nombre: service?.nombre || '',
    duracion: service?.duracion?.toString() || '',
    precio: service?.precio?.toString() || '',
    descripcion: service?.descripcion || '',
    activo: service?.activo ?? true,
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      setFormData({
        nombre: service?.nombre || '',
        duracion: service?.duracion?.toString() || '',
        precio: service?.precio?.toString() || '',
        descripcion: service?.descripcion || '',
        activo: service?.activo ?? true,
      });
    }
  }, [visible, service]);

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const validateForm = () => {
    if (!formData.nombre.trim()) {
      alert('El nombre del servicio es obligatorio');
      return false;
    }

    const duracion = parseInt(formData.duracion);
    if (!duracion || duracion <= 0) {
      alert('La duración debe ser un número mayor a 0');
      return false;
    }

    const precio = parseFloat(formData.precio);
    if (!precio || precio <= 0) {
      alert('El precio debe ser un número mayor a 0');
      return false;
    }

    return true;
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      const serviceData = {
        nombre: formData.nombre.trim(),
        duracion: parseInt(formData.duracion),
        precio: parseFloat(formData.precio),
        descripcion: formData.descripcion.trim() || undefined,
        activo: formData.activo,
      };

      let savedService: Servicio;
      if (service) {
        savedService = await db.updateServicio(service.id, serviceData);
      } else {
        savedService = await db.createServicio(serviceData);
      }

      onSave(savedService);
      onClose();
      alert(service ? 'Servicio actualizado' : 'Servicio creado');
    } catch (error) {
      console.error('Error saving service:', error);
      alert('No se pudo guardar el servicio');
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
            {service ? 'Editar Servicio' : 'Nuevo Servicio'}
          </h2>
          <button
            onClick={handleSave}
            disabled={loading}
            className={`flex items-center gap-2 px-4 py-1 rounded-md bg-blue-600 text-white font-semibold ${
              loading ? 'opacity-60 cursor-not-allowed' : ''
            }`}
          >
            <Save size={18} />
            {loading ? 'Guardando...' : 'Guardar'}
          </button>
        </div>

        {/* Body */}
        <div className="p-6 max-h-[70vh] overflow-y-auto space-y-6">
          {/* Icon */}
          <div className="flex flex-col items-center">
            <div className="w-20 h-20 rounded-full bg-blue-100 flex items-center justify-center mb-2">
              <Scissors size={32} className="text-blue-600" />
            </div>
            <p className="text-gray-500 text-sm">{service ? 'Editar servicio' : 'Nuevo servicio'}</p>
          </div>

          {/* Nombre */}
          <div className="flex flex-col space-y-1">
            <label className="text-gray-800 font-semibold">Nombre del servicio *</label>
            <input
              type="text"
              className="border border-gray-300 rounded-lg px-4 py-2 text-gray-800"
              value={formData.nombre}
              onChange={(e) => handleInputChange('nombre', e.target.value)}
              placeholder="Ej: Corte de cabello"
              disabled={loading}
            />
          </div>

          {/* Duración y Precio */}
          <div className="flex gap-4">
            <div className="flex flex-col space-y-1 flex-1">
              <label className="text-gray-800 font-semibold">Duración (minutos) *</label>
              <input
                type="number"
                className="border border-gray-300 rounded-lg px-4 py-2 text-gray-800"
                value={formData.duracion}
                onChange={(e) => handleInputChange('duracion', e.target.value)}
                placeholder="30"
                disabled={loading}
              />
            </div>
            <div className="flex flex-col space-y-1 flex-1">
              <label className="text-gray-800 font-semibold">Precio (€) *</label>
              <input
                type="number"
                step="0.01"
                className="border border-gray-300 rounded-lg px-4 py-2 text-gray-800"
                value={formData.precio}
                onChange={(e) => handleInputChange('precio', e.target.value)}
                placeholder="25.00"
                disabled={loading}
              />
            </div>
          </div>

          {/* Descripción */}
          <div className="flex flex-col space-y-1">
            <label className="text-gray-800 font-semibold">Descripción</label>
            <textarea
              className="border border-gray-300 rounded-lg px-4 py-2 text-gray-800 resize-none"
              value={formData.descripcion}
              onChange={(e) => handleInputChange('descripcion', e.target.value)}
              placeholder="Descripción opcional del servicio..."
              rows={3}
              disabled={loading}
            />
          </div>

          {/* Activo */}
          <div className="flex items-center justify-between bg-white p-4 border border-gray-200 rounded-lg">
            <div>
              <label className="font-semibold text-gray-800">Servicio activo</label>
              <p className="text-gray-500 text-sm">Los servicios inactivos no aparecen en las reservas</p>
            </div>
            <input
              type="checkbox"
              checked={formData.activo}
              onChange={(e) => handleInputChange('activo', e.target.checked)}
              disabled={loading}
              className="w-5 h-5 accent-blue-600"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
