import { supabase } from "../config/supabase.js";
const MAX_IDS = 1000;
const mensajesProcesados = new Set<string>();

export const intentarRegistrarMensaje= async (mensajeId: string,): Promise<boolean> => {const {error} = await supabase.from("mensajes_procesados").insert({mensaje_id: mensajeId})
if(!error){
  return true;
}
if(error.code === "23505"){
  return false;
}

console.error("Error registrado evento:",error.message);
return true;
};
export const liberarMensaje = async (mensajeId: string): Promise<void> => {
  const {error}= await supabase
  .from("mensajes_procesados")
  .delete()
  .eq("mensaje_id", mensajeId);
  if(error){
    console.error("Error liberando evento:" , error.message);
  }
};




