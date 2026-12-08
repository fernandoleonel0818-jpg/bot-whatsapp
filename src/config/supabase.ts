import { env } from "../config/env.js";
import { createClient } from "@supabase/supabase-js";

if(!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY){
    throw new Error("Faltan SUPABASE_URL o SUPAVASE_SERVICE_ROLE_KEY en .env")
}
export const supabase = createClient(env.SUPABASE_URL,env.SUPABASE_SERVICE_ROLE_KEY,{
    auth:{
        persistSession:false
    },
},
);

export const verificarConexionDB = async (): Promise<boolean> => {
    const { error } = await supabase
    .from("mensajes_procesados")
    .select("mensaje_id", {count: "exact", head: true });

if(error){
    console.error("Error verificado conexion a Supabase:", error.message);
    return false;
}
return true;
};