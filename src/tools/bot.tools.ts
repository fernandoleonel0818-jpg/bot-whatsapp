import { Type, type FunctionDeclaration } from "@google/genai";
import { deflate } from "node:zlib";

const consultarCatalogoTool: FunctionDeclaration = {
  name: "consultar_catalogo",
  description:
    "Obtiene el Catalogo de los productos lanzados a la venta como velas, perfuminas, Aceites, difusores, sahumerios, cascadas de humo y kits. Usarla solo cuando el usuario pregunta  por algunos de los productos nombrados anteriormente",
  parameters: {
    type: Type.OBJECT,
    properties: {
      busqueda: {
        type: Type.STRING,
        description:
          "Palabra clave,producto o aroma que busca el cliente por ejemplo : 'vela' , 'pachuli' , 'sahumerio' y 'perfumina'",
      },
      precio_maximo: {
        type: Type.NUMBER,
        description:
          "tope de precio en pesos si el cliente pide dentro de un presupuesto por ejemplo: 10000 pesos",
      },
    },
  },
};
const registrarInteresTool: FunctionDeclaration = {
  name: "registrar_interes",
  description:
    "Registra el interes o pedido de un cliente cuando el cliente quiera hacer un pedido, haclar con la dueña o anotarse en la lista de espera de los talleres",
  parameters: {
    type: Type.OBJECT,
    properties: {
      nombre_cliente: {
        type: Type.STRING,
        description: "nombre del cliente que realizo la consulta",
      },
      tipo_consulta: {
        type: Type.STRING,
        description: "tipos de consultas que hace el cliente",
        enum: ["productos", "talleres", "ambos"],
      },
      detalle: {
        type: Type.STRING,
        description: "detalle del producto o de los talleres en proceso",
      },
    },
    required: ["nombre_cliente", "detalle"],
  },
};
export const herramientasBot: FunctionDeclaration[] = [
  registrarInteresTool,
  consultarCatalogoTool,
];
export interface ArgsRegistrarInteres {
  nombre_cliente: string;
  detalle: string;
  tipo_consulta?: "productos" | "talleres" | "ambos";
}

export interface ArgsConsultarCatalogo{
  busqueda?: string;
  precio_maximo?: number;
}
