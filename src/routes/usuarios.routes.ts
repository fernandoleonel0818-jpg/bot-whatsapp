
import {Router, type NextFunction, type Request, type Response} from "express";
import { obtenerUsuarioExterno } from "../services/usuarios.types.js";
const router = Router();
router.get("/:id", async (req: Request, res: Response, next: NextFunction) => {
    const idNum = Number(req.params.id);
if(Number.isNaN(idNum) || idNum <= 0){
    res.status(400).json({error: "El ID debe ser un número positivo"});
    return;
}
try{
    const usuarioExterno = await obtenerUsuarioExterno(idNum);
    if(usuarioExterno){
        res.status(200).json(usuarioExterno);
    } else{
        res.status(404).json({error: "Usuario no encontrado"});
        return;
    }
}catch(error){
    next(error);
}
});   
export default router;