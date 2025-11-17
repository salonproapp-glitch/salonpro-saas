'use client';
import { useState, useEffect } from 'react';
import {
  User,
  Phone,
  CreditCard as Edit,
  Trash2,
  Plus,
  ToggleLeft,
  ToggleRight
} from 'lucide-react';
import WorkerModal from '@/components/modals/WorkerModal';
import { Trabajador, db } from '@/lib/supabase';

interface WorkersPageProps {
  onAddWorker?: () => void;
  negocioId?: string;
}

export default function WorkersPage({ onAddWorker, negocioId }: WorkersPageProps) {
  const [workers, setWorkers] = useState<Trabajador[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedWorker, setSelectedWorker] = useState<Trabajador | null>(null);

  useEffect(() => {
    loadWorkers();
  }, []);

  const loadWorkers = async () => {
    try {
      setLoading(true);
      const data = await db.getTrabajadores(negocioId);
      setWorkers(data);
    } catch (error: any) {
      console.error(error);
      alert('No se pudieron cargar los trabajadores');
    } finally {
      setLoading(false);
    }
  };

  const handleEditWorker = (worker: Trabajador) => {
    setSelectedWorker(worker);
    setModalVisible(true);
  };

  const handleDeleteWorker = async (workerId: string, workerName: string) => {
    if (confirm(`¿Estás seguro de eliminar a ${workerName}?`)) {
      try {
        await db.deleteTrabajador(workerId);
        setWorkers(prev => prev.filter(w => w.id !== workerId));
        alert('Trabajador eliminado');
      } catch (error) {
        console.error(error);
        alert('No se pudo eliminar el trabajador');
      }
    }
  };

  const handleToggleActive = async (worker: Trabajador) => {
    try {
      const newActivo = !worker.activo;
      const updatedWorker = await db.updateTrabajador(worker.id, {
        ...worker,
        activo: newActivo
      });
      setWorkers(prev => prev.map(w => w.id === worker.id ? updatedWorker : w));
    } catch (error) {
      console.error(error);
      alert('No se pudo cambiar el estado del trabajador');
    }
  };

  const handleAddWorker = () => {
    setSelectedWorker(null);
    setModalVisible(true);
  };

  const handleWorkerSaved = (worker: Trabajador) => {
    if (selectedWorker) {
      setWorkers(prev => prev.map(w => w.id === worker.id ? worker : w));
    } else {
      setWorkers(prev => [...prev, worker]);
    }
    loadWorkers();
  };

  const renderWorkerCard = (worker: Trabajador) => (
    <div key={worker.id} className="workerCard">
      <div className="workerHeader">
        <div className="workerInfo">
          <div className="workerAvatar">
            <User size={24} color="#667eea" />
          </div>
          <div className="workerDetails">
            <p className="workerName">{worker.nombre}</p>
            {worker.telefono && (
              <div className="phoneContainer">
                <Phone size={14} color="#6b7280" />
                <span className="workerPhone">{worker.telefono}</span>
              </div>
            )}
          </div>
        </div>
        <span
          className="statusText"
          style={{ color: worker.activo ? '#10b981' : '#ef4444' }}
        >
          {worker.activo ? 'Activo' : 'Inactivo'}
        </span>
      </div>

      <div className="workerActions">
        <button className="actionButton" onClick={() => handleEditWorker(worker)}>
          <Edit size={16} color="#667eea" /> Editar
        </button>
        <button className="actionButton" onClick={() => handleToggleActive(worker)}>
          {worker.activo ? <ToggleRight size={16} color="#10b981" /> : <ToggleLeft size={16} color="#ef4444" />}
          {worker.activo ? 'Desactivar' : 'Activar'}
        </button>
        <button className="actionButton deleteButton" onClick={() => handleDeleteWorker(worker.id, worker.nombre)}>
          <Trash2 size={16} color="#ef4444" /> Eliminar
        </button>
      </div>
    </div>
  );

  const renderEmptyState = () => (
    <div className="emptyState">
      <User size={64} color="#d1d5db" />
      <h2>No hay trabajadores registrados todavía</h2>
      <p>Añade tu primer trabajador para comenzar a gestionar las citas</p>
      <button className="addButton" onClick={handleAddWorker}>
        <Plus size={20} color="white" /> Añadir primer trabajador
      </button>
    </div>
  );

  if (loading) {
    return <div className="centered">Cargando trabajadores...</div>;
  }

  return (
    <div className="container">
      <div className="header">
        <h1>Trabajadores</h1>
        {workers.length > 0 && (
          <button className="addHeaderButton" onClick={handleAddWorker}>
            <Plus size={20} color="#667eea" /> Añadir
          </button>
        )}
      </div>

      {workers.length === 0 ? (
        renderEmptyState()
      ) : (
        <div className="workersGrid">
          {workers.map(renderWorkerCard)}
        </div>
      )}

      <WorkerModal
        visible={modalVisible}
        worker={selectedWorker}
        onClose={() => setModalVisible(false)}
        onSave={handleWorkerSaved}
      />
    </div>
  );
}
