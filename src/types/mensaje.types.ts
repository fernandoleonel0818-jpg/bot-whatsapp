export interface RespuestaPostExterno{
    id: number;
    tittle: string;
    body: string;
    userId: number;
}
export interface ResultadoEnvio{
    enviado: boolean;
    modo: "mock"| "meta";
    idExterno:string;
    fecha: string;
}

