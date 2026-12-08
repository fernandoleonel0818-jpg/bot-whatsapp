import { supabase } from "../config/supabase.js";
export interface MensajeHistorial {
  role: "user" | "model";
  parts: { text: string }[];
}
export interface FilaHistorialLDB{
  role:"user" | "model";
  texto: string
}
const MAX_MENSAJES = 10;
const historiaPorTelefono = new Map<string, MensajeHistorial[]>();
export const obtenerHistorial = async(telefono: string): Promise <MensajeHistorial[]> => {
  const {data , error} = await supabase
  .from("mensajes_historial")
  .select("role,texto")
  .eq("telefono", telefono)
  .order("id", { ascending: false})
  .limit(MAX_MENSAJES);
  if (error || !data){
    console.error("Error leyendo notas:", error?.message);
    return[];
  }
  return (data as FilaHistorialLDB[]).reverse().map((fila)=> ({
    role: fila.role,
    parts: [{text: fila.texto}],
  }));
};
export const guardarTurno = async (
  telefono: string,
  mensajeUsuario: string,
  respuestaBot: string,
): Promise<void> => {
  const {error} = await supabase.from("mensajes_historial").insert([
    {telefono, role: "user", texto: mensajeUsuario},
    {telefono, role: "model", texto: respuestaBot}
  ]);
  if(error){
    console.error("Error guardado turno:" , error.message);
  }

};
