'use client';
import { useState } from 'react';
import {
  Building,
  Clock,
  Palette,
  Image,
  Lock,
  LogOut,
  CreditCard as Edit,
  Save,
  X
} from 'lucide-react';

interface BusinessSettings {
  name: string;
  workingHours: {
    start: string;
    end: string;
  };
  address: string;
  themeColor: string;
  logo: string | null;
}

const mockSettings: BusinessSettings = {
  name: 'Salón Bella Vista',
  workingHours: { start: '09:00', end: '18:00' },
  address: 'Calle Principal 123, Madrid',
  themeColor: '#667eea',
  logo: null
};

export default function SettingsPage() {
  const [settings, setSettings] = useState<BusinessSettings>(mockSettings);
  const [isEditing, setIsEditing] = useState(false);
  const [editedSettings, setEditedSettings] = useState<BusinessSettings>(mockSettings);

  const handleEdit = () => {
    setEditedSettings(settings);
    setIsEditing(true);
  };

  const handleSave = () => {
    setSettings(editedSettings);
    setIsEditing(false);
    alert('Configuración guardada correctamente');
  };

  const handleCancel = () => {
    setEditedSettings(settings);
    setIsEditing(false);
  };

  const handleChangePassword = () => {
    if (confirm('Se enviará un enlace de recuperación a tu email registrado. ¿Enviar?')) {
      alert('Revisa tu email para cambiar la contraseña');
    }
  };

  const handleLogout = () => {
    if (confirm('¿Estás seguro de que quieres cerrar sesión?')) {
      alert('Cerrando sesión...');
      // Aquí redirigirías con router.push('/') si usaras next/navigation
    }
  };

  const themeColors = ['#667eea', '#f093fb', '#4facfe', '#43e97b', '#fa709a', '#ffecd2', '#a8edea', '#d299c2'];

  return (
    <div className="container">
      <div className="header">
        <h1 className="title">Configuración</h1>
        {!isEditing ? (
          <button className="editButton" onClick={handleEdit}>
            <Edit size={20} color="#667eea" />
            <span>Editar</span>
          </button>
        ) : (
          <div className="editActions">
            <button className="cancelButton" onClick={handleCancel}><X size={18} color="#ef4444" /></button>
            <button className="saveButton" onClick={handleSave}><Save size={18} color="white" /></button>
          </div>
        )}
      </div>

      <div className="scrollView">
        <div className="content">

          {/* Datos del Negocio */}
          <div className="section">
            <div className="sectionHeader"><Building size={20} color="#667eea"/><span>Datos del Negocio</span></div>
            
            <div className="settingItem">
              <label>Nombre del negocio</label>
              {isEditing ? (
                <input
                  type="text"
                  value={editedSettings.name}
                  onChange={(e) => setEditedSettings(prev => ({ ...prev, name: e.target.value }))}
                />
              ) : (
                <p>{settings.name}</p>
              )}
            </div>

            <div className="settingItem">
              <label>Dirección</label>
              {isEditing ? (
                <textarea
                  value={editedSettings.address}
                  onChange={(e) => setEditedSettings(prev => ({ ...prev, address: e.target.value }))}
                />
              ) : (
                <p>{settings.address}</p>
              )}
            </div>
          </div>

          {/* Horario Laboral */}
          <div className="section">
            <div className="sectionHeader"><Clock size={20} color="#667eea"/><span>Horario Laboral</span></div>
            <div className="timeContainer">
              <div className="timeItem">
                <label>Apertura</label>
                {isEditing ? (
                  <input
                    type="time"
                    value={editedSettings.workingHours.start}
                    onChange={(e) => setEditedSettings(prev => ({ ...prev, workingHours: { ...prev.workingHours, start: e.target.value }}))}
                  />
                ) : (
                  <p>{settings.workingHours.start}</p>
                )}
              </div>
              <div className="timeItem">
                <label>Cierre</label>
                {isEditing ? (
                  <input
                    type="time"
                    value={editedSettings.workingHours.end}
                    onChange={(e) => setEditedSettings(prev => ({ ...prev, workingHours: { ...prev.workingHours, end: e.target.value }}))}
                  />
                ) : (
                  <p>{settings.workingHours.end}</p>
                )}
              </div>
            </div>
          </div>

          {/* Personalización */}
          <div className="section">
            <div className="sectionHeader"><Palette size={20} color="#667eea"/><span>Personalización</span></div>
            <div className="settingItem">
              <label>Color del tema</label>
              {isEditing ? (
                <div className="colorPicker">
                  {themeColors.map(color => (
                    <div
                      key={color}
                      className={`colorOption ${editedSettings.themeColor === color ? 'selectedColor' : ''}`}
                      style={{ backgroundColor: color }}
                      onClick={() => setEditedSettings(prev => ({ ...prev, themeColor: color }))}
                    />
                  ))}
                </div>
              ) : (
                <div className="currentColor">
                  <div className="colorPreview" style={{ backgroundColor: settings.themeColor }} />
                  <span>Color actual</span>
                </div>
              )}
            </div>

            <div className="settingItem">
              <div className="logoSection"><Image size={20} color="#6b7280"/><span>Logo del negocio</span></div>
              <p>{settings.logo ? 'Logo configurado' : 'Sin logo'}</p>
            </div>
          </div>

          {/* Control de acceso */}
          <div className="section">
            <div className="sectionHeader"><Lock size={20} color="#667eea"/><span>Control de Acceso</span></div>
            <button className="actionItem" onClick={handleChangePassword}>
              <span>Cambiar contraseña</span>
              <span>Actualizar tu contraseña de acceso</span>
            </button>
          </div>

          {/* Cerrar sesión */}
          <div className="section">
            <button className="logoutItem" onClick={handleLogout}>
              <LogOut size={20} color="#ef4444"/>
              <span>Cerrar sesión</span>
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
