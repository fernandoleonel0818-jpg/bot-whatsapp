
import { supabase } from "../config/supabase.js";

export type ContextoEjecucion = {
  telefono: string;
};
export async function ejecutarHerramienta(
  nombre: string,
  args: Record<string, unknown>,
  contexto: ContextoEjecucion,
): Promise<Record<string, unknown>> {
  switch (nombre) {
    case "consultar_catalogo": {
      const categoria =
        typeof args.categoria === "string" ? args.categoria.trim() : "";
      const busqueda =
        typeof args.busqueda === "string" ? args.busqueda.trim() : "";
      const precioMaximo =
        typeof args.precio_maximo === "number" ? args.precio_maximo : undefined;

      let query = supabase
        .from("productos")
        .select("nombre, categoria, precio, descripcion")
        .eq("activo", true);

      if (categoria) {
        query = query.ilike("categoria", categoria);
      }
      if (busqueda) {
        const terminoSeguro = busqueda.replace(/,/g, " ");
        query = query.or(
          `nombre.ilike.%${terminoSeguro}%,descripcion.ilike.%${terminoSeguro}%`,
        );
      }
      if (precioMaximo !== undefined) {
        query = query.lte("precio", precioMaximo);
      }
      const { data, error } = await query.order("precio", { ascending: true });
      if (error) {
        console.error("[Tool Executor] Error al consultar productos:", error);
        return {
          ok: false,
          error: "No se pudo consultar el catalogo en este momento.",
        };
      }
      return {
        ok: true,
        cantidad: data.length,
        productos: data,
      };
    }
    case "registrar_interes": {
      const nombreCliente =
        typeof args.nombre_cliente === "string"
          ? args.nombre_cliente.trim()
          : "";
      const detalle =
        typeof args.detalle === "string" ? args.detalle.trim() : "";
      const tipoConsulta =
        typeof args.tipo_consulta === "string" && args.tipo_consulta.trim()
          ? args.tipo_consulta.trim()
          : "otro";

      if (!nombreCliente || !detalle) {
        return {
          ok: false,
          error:
            "Faltan datos obligatorios: se necesita nombre_cliente y detalle.",
        };
      }

      const { data, error } = await supabase
        .from("intereses")
        .insert({
          telefono: contexto.telefono,
          nombre_cliente: nombreCliente,
          tipo_consulta: tipoConsulta,
          detalle,
        })
        .select("id")
        .single();

      if (error) {
        console.error("[Tool Executor] Error al registrar interés:", error);
        return {
          ok: false,
          error: "No se pudo guardar el registro en la base de datos.",
        };
      }

      console.log("[Tool Executor] Nuevo interés guardado en Supabase:", {
        id: data.id,
        telefono: contexto.telefono,
        nombreCliente,
        tipoConsulta,
      });

      return {
        ok: true,
        id: data.id,
        mensaje: "Interés registrado correctamente.",
      };
    }
    default: {
      return { error: "Herramienta invalida" };
    }
  }
}
