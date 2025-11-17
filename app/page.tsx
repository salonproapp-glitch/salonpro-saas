'use client';
import { useRouter } from 'next/navigation';

export default function HomePage() {
  const router = useRouter();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#1E293B] text-white p-4">
      {/* Nombre de la app */}
      <h1 className="text-4xl font-bold mb-8">SalonPro SaaS</h1>

      {/* Botones para registro */}
      <div className="flex gap-4 mb-6">
        <button
          className="px-6 py-2 rounded bg-blue-600 hover:bg-blue-700 transition"
          onClick={() => router.push('/auth/register?rol=negocio')}
        >
          Negocio
        </button>
        <button
          className="px-6 py-2 rounded bg-green-600 hover:bg-green-700 transition"
          onClick={() => router.push('/auth/register?rol=cliente')}
        >
          Cliente
        </button>
      </div>

      {/* Texto para quienes ya tienen cuenta */}
      <p className="text-gray-300">
        Ya tengo cuenta:{' '}
        <span
          className="text-blue-400 underline cursor-pointer"
          onClick={() => router.push('/auth/login')}
        >
          Iniciar sesión
        </span>
      </p>
    </div>
  );
}
