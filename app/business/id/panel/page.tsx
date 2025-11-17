"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import {
  Calendar,
  Users,
  Settings,
  Briefcase,
  UserCheck,
  LogOut,
  Plus,
  ChevronLeft,
  ChevronRight,
  Search,
  Filter,
  User,
} from "lucide-react";

import WorkersPage from "@/components/WorkersPage";
import ServicesPage from "@/components/ServicesPage";
import ClientsPage from "@/components/ClientsPage";
import SettingsPage from "@/components/SettingsPage";
import AppointmentModal from "@/components/modals/AppointmentModal";

import { db } from "@/lib/supabase";

const timeSlots = Array.from({ length: (18 - 9) * 2 }, (_, i) => {
  const hour = 9 + Math.floor(i / 2);
  const minutes = i % 2 === 0 ? "00" : "30";
  return `${hour}:${minutes}`;
});

const appointmentColors = [
  "#8B7355",
  "#93C5FD",
  "#6B7280",
  "#F59E0B",
  "#10B981",
  "#EF4444",
  "#8B5CF6",
  "#F97316",
];

export default function BusinessPanel() {
  const { id: businessId } = useParams();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("calendario");
  const [currentDate, setCurrentDate] = useState(new Date());
  const [business, setBusiness] = useState(null);
  const [workers, setWorkers] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  const [appointmentModalVisible, setAppointmentModalVisible] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [selectedWorkerId, setSelectedWorkerId] = useState(undefined);

  useEffect(() => {
    if (!businessId) return;
    loadBusinessData();
    if (activeSection === "calendario") loadCalendarData();
  }, [businessId, activeSection, currentDate]);

  const loadBusinessData = async () => {
    try {
      const data = await db.getNegocio(businessId);
      setBusiness(data);
    } catch {
      alert("Error cargando negocio");
    }
  };

  const loadCalendarData = async () => {
    try {
      setLoading(true);

      const dateStr = currentDate.toISOString().split("T")[0];

      const [ws, aps] = await Promise.all([
        db.getTrabajadores(businessId),
        db.getCitas(businessId, dateStr),
      ]);

      const apsFull = await Promise.all(
        aps.map(async (a) => ({
          ...a,
          cliente: { nombre: await db.getClientNameById(a.cliente_id) },
          trabajador: await db.getTrabajadorById(a.trabajador_id),
          servicio: await db.getServicioById(a.servicio_id),
        }))
      );

      setWorkers(ws.filter((w) => w.activo));
      setAppointments(apsFull);
    } catch (e) {
      console.log(e);
      alert("Error cargando calendario");
    } finally {
      setLoading(false);
    }
  };

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  const navigateDate = (dir) => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() + (dir === "next" ? 1 : -1));
    setCurrentDate(newDate);
  };

  const getAppointmentColor = (id) => {
    const hash = parseInt(id.replace(/-/g, "").slice(0, 8), 16);
    return appointmentColors[hash % appointmentColors.length];
  };

  const getAppointmentForSlot = (workerId, timeSlot) =>
    appointments.find((a) => {
      const d = new Date(a.fecha);
      const t = `${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`;
      return a.trabajador_id === workerId && t === timeSlot;
    });

  const handleAddAppointment = (workerId) => {
    setSelectedAppointment(null);
    setSelectedWorkerId(workerId);
    setAppointmentModalVisible(true);
  };

  const handleAppointmentSaved = async () => {
    await loadCalendarData();
  };

  const renderCalendarView = () => (
    <div className="calendar-wrapper">
      {/* HEADER DE TRABAJADORES */}
      <div className="calendar-workers-header">
        <div className="time-col-header" />
        {workers.map((w) => (
          <div key={w.id} className="worker-header">
            <div className="avatar">
              <User size={16} color="#667eea" />
            </div>
            <span>{w.nombre}</span>

            <button
              className="worker-add-btn"
              onClick={() => handleAddAppointment(w.id)}
            >
              <Plus size={12} color="#667eea" />
            </button>
          </div>
        ))}
      </div>

      {/* GRID */}
      <div className="calendar-grid">
        {timeSlots.map((slot) => (
          <div key={slot} className="row">
            <div className="time-col">{slot}</div>

            {workers.map((w) => {
              const apt = getAppointmentForSlot(w.id, slot);
              return (
                <div key={w.id + slot} className="cell">
                  {apt && (
                    <div
                      className="appointment"
                      style={{ background: getAppointmentColor(apt.id) }}
                      onClick={() => {
                        setSelectedAppointment(apt);
                        setAppointmentModalVisible(true);
                      }}
                    >
                      <strong>{apt.cliente?.nombre}</strong>
                      <small>
                        {new Date(apt.fecha).getHours()}:
                        {String(new Date(apt.fecha).getMinutes()).padStart(
                          2,
                          "0"
                        )}
                      </small>
                      <small>{apt.servicio?.nombre}</small>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {/* FAB */}
      <button
        className="fab-btn"
        onClick={() => handleAddAppointment(undefined)}
      >
        <Plus size={24} color="white" />
      </button>
    </div>
  );

  return (
    <div className="panel-container">
      {/* HEADER */}
      <header className="panel-header">
        <button className="menu-btn" onClick={toggleSidebar}>
          <div className="menu-icon">
            <span />
            <span />
            <span />
          </div>
        </button>

        <div className="header-center">
          <h2>
            {activeSection === "calendario"
              ? "Calendario"
              : activeSection === "trabajadores"
              ? "Trabajadores"
              : activeSection === "servicios"
              ? "Servicios"
              : activeSection === "clientes"
              ? "Clientes"
              : "Configuración"}
          </h2>
          <p>{business?.nombre}</p>

          {activeSection === "calendario" && (
            <div className="date-nav">
              <button onClick={() => navigateDate("prev")}>
                <ChevronLeft size={18} />
              </button>

              <span>
                {currentDate.toLocaleDateString("es-ES", {
                  weekday: "short",
                  day: "numeric",
                  month: "short",
                })}
              </span>

              <button onClick={() => navigateDate("next")}>
                <ChevronRight size={18} />
              </button>
            </div>
          )}
        </div>

        <div className="header-actions">
          {activeSection === "calendario" && (
            <>
              <button>
                <Search size={20} />
              </button>
              <button>
                <Filter size={20} />
              </button>
            </>
          )}

          <button className="logout-btn">
            <LogOut size={20} color="#ef4444" />
          </button>
        </div>
      </header>

      {/* SIDEBAR */}
      {sidebarOpen && (
        <>
          <div className="overlay" onClick={() => setSidebarOpen(false)} />
          <aside className="sidebar">
            <div className="sidebar-title">{business?.nombre}</div>

            <nav>
              <button
                className={activeSection === "calendario" ? "active" : ""}
                onClick={() => setActiveSection("calendario")}
              >
                <Calendar size={18} />
                Calendario
              </button>

              <button
                className={activeSection === "trabajadores" ? "active" : ""}
                onClick={() => setActiveSection("trabajadores")}
              >
                <Users size={18} />
                Trabajadores
              </button>

              <button
                className={activeSection === "servicios" ? "active" : ""}
                onClick={() => setActiveSection("servicios")}
              >
                <Briefcase size={18} />
                Servicios
              </button>

              <button
                className={activeSection === "clientes" ? "active" : ""}
                onClick={() => setActiveSection("clientes")}
              >
                <UserCheck size={18} />
                Clientes
              </button>

              <button
                className={activeSection === "configuracion" ? "active" : ""}
                onClick={() => setActiveSection("configuracion")}
              >
                <Settings size={18} />
                Configuración
              </button>

              <hr />

              <button className="logout" onClick={() => alert("logout")}>
                <LogOut size={18} />
                Cerrar sesión
              </button>
            </nav>
          </aside>
        </>
      )}

      {/* CONTENIDO */}
      <main className="panel-content">
        {activeSection === "calendario" && renderCalendarView()}
        {activeSection === "trabajadores" && (
          <WorkersPage negocioId={businessId} />
        )}
        {activeSection === "servicios" && (
          <ServicesPage negocioId={businessId} />
        )}
        {activeSection === "clientes" && <ClientsPage />}
        {activeSection === "configuracion" && <SettingsPage />}
      </main>

      <AppointmentModal
        visible={appointmentModalVisible}
        appointment={selectedAppointment}
        selectedDate={currentDate}
        selectedWorkerId={selectedWorkerId}
        onClose={() => setAppointmentModalVisible(false)}
        onSave={handleAppointmentSaved}
      />
    </div>
  );
}
