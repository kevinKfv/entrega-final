import { Request, Response, NextFunction } from 'express';
import { authService } from './autenticacion.service';

export class AuthController {
  async register(req: Request, res: Response, next: NextFunction) {
    try {
      const files = req.files as { [fieldname: string]: Express.Multer.File[] } | undefined;
      const fotoFrente = files?.['fotoFrente']?.[0]?.buffer;
      const fotoDorso = files?.['fotoDorso']?.[0]?.buffer;
      const result = await authService.register(req.body, { fotoFrente, fotoDorso });
      res.status(201).json(result);
    } catch (error: any) {
      console.error("[REGISTRO ERROR]:", error);
      res.status(400).json({ status: 'error', message: error.message });
    }
  }

  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await authService.login(req.body);
      res.json(result);
    } catch (error: any) {
      res.status(401).json({ status: 'error', message: error.message });
    }
  }

  async completeRegistration(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await authService.completeRegistration(req.body);
      res.json(result);
    } catch (error: any) {
      res.status(400).json({ status: 'error', message: error.message });
    }
  }

  async validarCliente(req: Request, res: Response, next: NextFunction) {
    try {
      const clienteId = parseInt(req.params.id, 10);
      const result = await authService.validarCliente(clienteId);
      res.json(result);
    } catch (error: any) {
      res.status(400).json({ status: 'error', message: error.message });
    }
  }

  async rechazarCliente(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) return res.status(400).json({ error: 'ID inválido' });
      const result = await authService.rechazarCliente(id);
      res.json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async olvideContrasena(req: Request, res: Response, next: NextFunction) {
    try {
      const { email } = req.body;
      const result = await authService.forgotPassword(email);
      res.json(result);
    } catch (error: any) {
      // Devolver siempre 200 para no filtrar qué emails existen
      res.json({ message: 'Si el correo existe en nuestra base de datos, recibirás instrucciones para restablecer tu contraseña.' });
    }
  }
}

export const authController = new AuthController();
