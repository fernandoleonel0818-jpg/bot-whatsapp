import type { promises } from "node:dns";
import {
  type ArgsConsultarCatalogo,
  type ArgsRegistrarInteres,
} from "./bot.tools.js";
import { error } from "node:console";

type Producto = {
  nombre: string;
  precio: number;
  categoria: string;
  descripcion: string;
};
const CATALOGO_PRUEBA: Producto[] = [
  {
    nombre: "Vela Pino",
    precio: 3000,
    categoria: "vela",
    descripcion:
      "Un detalle hermoso para regalar. Vela navideña hecha con mucho amor, ideal para decorar tu mesa, perfumar tu hogar y compartir el espíritu navideño",
  },
  {
    nombre: "Perfumina Pachuli",
    precio: 5000,
    categoria: "Perfumina",
    descripcion:
      "Perfumina textil y corporal. Hecha con 100% cosmética natural y aromaterapia pura. ¿Para qué sirve el Pachuli Es un aroma cálido, terroso y envolvente Ayuda a relajar, bajar la ansiedad y conectar con la calma. También se lo asocia con la energía, la confianza y la atracción.Ideal para perfumar tu ropa, tu piel, cortinas, almohadas y sábanas, y dejar un aroma que abraza",
  },
  {
    nombre: "Difusor con Flor Difusora",
    precio: 5000,
    categoria: "Difusores",
    descripcion:
      "Aroma Encantador Viví la experiencia en tus ambientes.La flor de tela absorbe la fragancia y la libera de a poco, perfumando tu hogar de forma suave y continua.Un detalle hermoso que decora y aromatiza.",
  },
  {
    nombre: "Sahumerios Artesanales",
    precio: 2000,
    categoria: "Sahumerios",
    descripcion:
      "Sahumerios Artesanales de - Pack x3 Perfumados con Champa.100% artesanales, sin nitrato de potasio.Duran aproximadamente 1 hora prendidos.",
  },
];
export async function ejecutarHerramienta(
  nombre: string,
  args: Record<string, unknown>,
): Promise<Record<string, unknown>> {
  switch (nombre) {
    case "consultar_catalogo": {
      const { busqueda, precio_maximo } = args as ArgsConsultarCatalogo;
      let resultados = CATALOGO_PRUEBA;
      if (busqueda) {
        const textobusqueda = busqueda.toLowerCase();
        resultados = resultados.filter(
          (producto) =>
            producto.nombre.toLowerCase().includes(textobusqueda) ||
            producto.categoria.toLowerCase().includes(textobusqueda) ||
            producto.descripcion.toLowerCase().includes(textobusqueda),
        );
      }
      if (precio_maximo !== undefined) {
        resultados = resultados.filter(
          (productos) => productos.precio <= precio_maximo,
        );
      }
      return { productos: resultados };
    }
    case "registrar_interes": {
      const { nombre_cliente, detalle, tipo_consulta } =
        args as unknown as ArgsRegistrarInteres;

      if (!nombre_cliente || !detalle) {
        return { error: "datos invalidos:nombre y detalle " };
      }
      console.log("Nuevo registro:", {
        nombre_cliente,
        detalle,
        tipo_consulta,
      });

      return { ok: true, mensaje: "reserva registrada correctamente." };
    }
    default: {
      return { error: "Herramienta invalida" };
    }
  }
}
