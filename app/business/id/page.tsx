'use client';
export default function BusinessPage({ params }: { params: { id: string } }) {
  const { id } = params;
  return (
    <div>
      <h1>Negocio {id}</h1>
      <p>Información del negocio y servicios disponibles</p>
    </div>
  );
}
