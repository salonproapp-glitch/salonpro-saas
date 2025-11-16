import { supabase } from "@/lib/supabase";

export default async function TestSupabase() {
  const { data, error } = await supabase.from("negocios").select("*").limit(1);

  return (
    <div style={{ padding: 20 }}>
      <h1>Test Supabase</h1>
      {error && <p>Error: {error.message}</p>}
      {data && <pre>{JSON.stringify(data, null, 2)}</pre>}
    </div>
  );
}
