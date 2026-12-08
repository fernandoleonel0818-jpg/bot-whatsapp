import { type UsuarioExterno } from "../types/usuario.types.js";
export const obtenerUsuarioExterno = async (id: number): Promise<UsuarioExterno | null> => {
    const response = await fetch(`https://jsonplaceholder.typicode.com/users/${id}`, {signal: AbortSignal.timeout(5000)});
    if(response.status === 404) {
        return null;
    }
    if(!response.ok) {
        throw new Error(`Error al obtener el usuario externo: ${response.status} ${response.statusText}`);
    }
    const usuario = (await response.json()) as UsuarioExterno;
    return {
        id: usuario.id,
        name: usuario.name,
        email: usuario.email,
        phone: usuario.phone
    }; 
} 