import { supabase } from "../config/supabase.js";
import { notificarNuevoInteres } from "../services/notificacion.services.js";

export type ContextoEjecucion = {
  telefono: string;
};
const normalizarTexto = (texto: string): string =>
  texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
export async function ejecutarHerramienta(
  nombre: string,
  args: Record<string, unknown>,
  contexto: ContextoEjecucion,
): Promise<Record<string, unknown>> {
  switch (nombre) {
    case "consultar_catalogo": {
      const categoria =
        typeof args.categoria === "string"
          ? normalizarTexto(args.categoria)
          : "";
      const busqueda =
        typeof args.busqueda === "string" ? normalizarTexto(args.busqueda) : "";
      const precioMaximo =
        typeof args.precio_maximo === "number" ? args.precio_maximo : undefined;

      let query = supabase
        .from("productos")
        .select("nombre, categoria, precio, descripcion")
        .eq("activo", true);

      if (precioMaximo !== undefined) {
        query = query.lte("precio", precioMaximo);
      }

      const { data, error } = await query.order("precio", { ascending: true });

      if (error) {
        console.error("[Tool Executor] Error al consultar productos:", error);
        return {
          ok: false,
          error: "No se pudo consultar el catálogo en este momento.",
        };
      }

      const productosFiltrados = data.filter((producto) => {
        const nombreNorm = normalizarTexto(producto.nombre);
        const descNorm = normalizarTexto(producto.descripcion);
        const catNorm = normalizarTexto(producto.categoria);

        if (
          categoria &&
          !catNorm.includes(categoria) &&
          !categoria.includes(catNorm)
        ) {
          return false;
        }

        if (
          busqueda &&
          !nombreNorm.includes(busqueda) &&
          !descNorm.includes(busqueda)
        ) {
          return false;
        }

        return true;
      });

      return {
        ok: true,
        cantidad: productosFiltrados.length,
        productos: productosFiltrados,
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
      await notificarNuevoInteres({
        id: data.id,
        telefono: contexto.telefono,
        nombreCliente,
        tipoConsulta,
        detalle,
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
