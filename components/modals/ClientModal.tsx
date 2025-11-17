import { useState, useEffect } from 'react';
import { X, Save, User } from 'lucide-react';
import { Cliente, db } from '@/lib/supabase';

interface ClientModalProps {
  visible: boolean;
  client?: Cliente | null;
  onClose: () => void;
  onSave: (client: Cliente) => void;
}

export default function ClientModal({ visible, client, onClose, onSave }: ClientModalProps) {
  const [formData, setFormData] = useState({
    nombre: client?.nombre || '',
    telefono: client?.telefono || '',
    email: client?.email || '',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      setFormData({
        nombre: client?.nombre || '',
        telefono: client?.telefono || '',
        email: client?.email || '',
      });
    }
  }, [visible, client]);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const validateForm = () => {
    if (!formData.nombre.trim()) {
      alert('El nombre es obligatorio');
      return false;
    }
    if (formData.email && !formData.email.includes('@')) {
      alert('El email no es válido');
      return false;
    }
    return true;
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      const clientData = {
        nombre: formData.nombre.trim(),
        telefono: formData.telefono.trim() || undefined,
        email: formData.email.trim() || undefined,
      };

      let savedClient: Cliente;
      if (client) {
        savedClient = await db.updateCliente(client.id, clientData);
      } else {
        savedClient = await db.createCliente(clientData);
      }

      onSave(savedClient);
      onClose();
      alert(client ? 'Cliente actualizado' : 'Cliente creado');
    } catch (error) {
      console.error('Error saving client:', error);
      alert('No se pudo guardar el cliente');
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
            {client ? 'Editar Cliente' : 'Nuevo Cliente'}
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
              <User size={32} className="text-blue-600" />
            </div>
            <p className="text-gray-500 text-sm">{client ? 'Editar cliente' : 'Nuevo cliente'}</p>
          </div>

          {/* Nombre */}
          <div className="flex flex-col space-y-1">
            <label className="text-gray-800 font-semibold">Nombre completo *</label>
            <input
              type="text"
              className="border border-gray-300 rounded-lg px-4 py-2 text-gray-800"
              value={formData.nombre}
              onChange={(e) => handleInputChange('nombre', e.target.value)}
              placeholder="Ej: María García López"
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
              placeholder="+34 123 456 789"
              disabled={loading}
            />
          </div>

          {/* Email */}
          <div className="flex flex-col space-y-1">
            <label className="text-gray-800 font-semibold">Email</label>
            <input
              type="email"
              className="border border-gray-300 rounded-lg px-4 py-2 text-gray-800"
              value={formData.email}
              onChange={(e) => handleInputChange('email', e.target.value)}
              placeholder="cliente@ejemplo.com"
              disabled={loading}
            />
          </div>

          {/* Info */}
          <div className="bg-blue-100 p-4 rounded-lg">
            <p className="text-blue-600 text-sm">
              Los datos de contacto son opcionales, pero recomendamos al menos el teléfono para confirmar las citas.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
