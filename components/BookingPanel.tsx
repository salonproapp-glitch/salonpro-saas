+'use client';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import dayjs from 'dayjs';

export default function BookingPanel({
  negocioId,
  clienteId,
  usuarioId,
}: {
  negocioId: string;
  clienteId: string;
  usuarioId?: string;
}) {
  const [trabajadores, setTrabajadores] = useState<any[]>([]);
  const [servicios, setServicios] = useState<any[]>([]);
  const [citas, setCitas] = useState<any[]>([]);
  const [selectedTrab, setSelectedTrab] = useState<string>('');
  const [selectedServ, setSelectedServ] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedHour, setSelectedHour] = useState<string>('');

  const horarios = ['09:00','10:00','11:00','12:00','13:00','14:00','15:00','16:00'];

  useEffect(() => {
    const load = async () => {
      const { data: tr } = await supabase.from('trabajadores').select('*').eq('negocio_id', negocioId);
      setTrabajadores(tr || []);
      const { data: sv } = await supabase.from('servicios').select('*').eq('negocio_id', negocioId);
      setServicios(sv || []);
      const { data: ct } = await supabase.from('citas').select('*').eq('negocio_id', negocioId);
      setCitas(ct || []);
    };
    load();
  }, [negocioId]);

  const fechasDisponibles = () => {
    const res: string[] = [];
    for (let i=0;i<14;i++){
      const f = dayjs().add(i,'day').format('YYYY-MM-DD');
      const citasDia = citas.filter(c=>c.fecha===f);
      if (citasDia.length < horarios.length) res.push(f);
    }
    return res;
  };

  const horasDisponibles = (fecha: string) => {
    const citasDia = citas.filter(c=>c.fecha===fecha && (selectedTrab ? c.trabajador_id===selectedTrab : true));
    return horarios.filter(h => !citasDia.some(c=>c.hora===h));
  };

  const confirmar = async () => {
    if (!selectedServ || !selectedDate || !selectedHour) return alert('Completa todo');
    const { error } = await supabase.from('citas').insert({
      negocio_id: negocioId,
      cliente_id: clienteId,
      usuario_id: usuarioId || null,
      trabajador_id: selectedTrab || null,
      servicio_id: selectedServ,
      fecha: selectedDate,
      hora: selectedHour
    });
    if (error) return alert('Error: '+error.message);
    alert('Cita creada');
    const { data: ct } = await supabase.from('citas').select('*').eq('negocio_id', negocioId);
    setCitas(ct || []);
  };

  return (
    <div>
      <select onChange={e=>setSelectedServ(e.target.value)}>
        <option value="">Selecciona servicio</option>
        {servicios.map(s => <option key={s.id} value={s.id}>{s.nombre}</option>)}
      </select>

      <select onChange={e=>setSelectedTrab(e.target.value)}>
        <option value="">Trabajador (opcional)</option>
        {trabajadores.map(t => <option key={t.id} value={t.id}>{t.nombre}</option>)}
      </select>

      <select onChange={e=>setSelectedDate(e.target.value)}>
        <option value="">Selecciona fecha</option>
        {fechasDisponibles().map(f => <option key={f} value={f}>{f}</option>)}
      </select>

      {selectedDate && (
        <select onChange={e=>setSelectedHour(e.target.value)}>
          <option value="">Selecciona hora</option>
          {horasDisponibles(selectedDate).map(h=> <option key={h} value={h}>{h}</option>)}
        </select>
      )}

      <button onClick={confirmar}>Confirmar</button>
    </div>
  );
}
