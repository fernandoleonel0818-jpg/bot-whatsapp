import {Router, type Request, type Response} from "express";
import {type Contacto} from "../types/contacto.types.js";
import {apiKeyMiddleware} from "../middlewares/auth.middleware.js";

const router = Router();

const contactos: Contacto[] = [
    {id: 1, nombre: "Juan", telefono: "123456789", activo: true},
    {id: 2, nombre: "Maria", telefono: "987654321", activo: false},
    {id: 3, nombre: "Pedro", telefono: "456789123", activo: true},
];
let siguienteid = 4;

router.get("/", (req: Request, res: Response) => {
     const {activo} = req.query;
    if (activo === "true") {
        res.status(200).json(contactos.filter(c => c.activo));
        
        return;
    } else if (activo === "false") {
        res.status(200).json(contactos.filter(c => !c.activo));
        return;
    }
    res.status(200).json(contactos);
});

router.get("/:id", (req: Request, res: Response) => {
     const {id} = req.params;
    const idNumber = Number(id);
    if (Number.isNaN(idNumber)) {
        res.status(400).json({error: "ID inválido"});
        return;
    }
    const contacto = contactos.find(c => c.id === idNumber);
    if (contacto) {
        res.status(200).json(contacto);
    } else {
        res.status(404).json({error: "Contacto no encontrado"});
    }
}); 

router.post("/", apiKeyMiddleware, (req: Request, res: Response) => {
     const {nombre, telefono} = req.body ?? {};
    if(typeof nombre !== "string"){
        res.status(400).json({error: "Nombre debe ser una cadena de texto"});
        return;
    }
    if(typeof telefono !== "string"){
        res.status(400).json({error: "Teléfono debe ser una cadena de texto"});
        return;
    }
    if( nombre.trim().length === 0) {
        res.status(400).json({error: "Nombre es requerido"});
        return;
    }
    if (telefono.trim().length === 0){
        res.status(400).json({error: "Teléfono es requerido"});
        return;
    }
   
    const nuevoContacto: Contacto = {
        id: siguienteid,
        nombre: nombre.trim(),
        telefono: telefono.trim(),
        activo: true
    };
    siguienteid++;
    contactos.push(nuevoContacto);
    res.status(201).json(nuevoContacto);
});
export default router;