'use client';
import { ReactNode } from 'react';
import Link from 'next/link';

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div style={{ display: 'flex' }}>
      <aside style={{ width: 200, background: '#1e40af', color: 'white', padding: 20 }}>
        <h2>Panel Negocio</h2>
        <ul>
          <li><Link href="/dashboard">Inicio</Link></li>
          <li><Link href="/dashboard">Citas</Link></li>
          <li><Link href="/dashboard">Servicios</Link></li>
        </ul>
      </aside>
      <main style={{ flex: 1, padding: 20 }}>
        {children}
      </main>
    </div>
  );
}
