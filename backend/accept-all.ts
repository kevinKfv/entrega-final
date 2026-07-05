import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';
import { sendTemporaryPasswordEmail } from './src/utilidades/correo';

const prisma = new PrismaClient();

async function main() {
  console.log('--- Aprobando Tareas Pendientes Automáticamente ---');

  // 1. Activar todas las cuentas pendientes
  const cuentas = await prisma.extra_credencialesCliente.findMany({ 
    where: { estadoCredencial: 'pendiente' },
    include: { clientes: { include: { personas: true } } }
  });
  
  for (const c of cuentas) {
    // 1. Generar clave temporal
    const tempCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    const passwordHash = await bcrypt.hash(tempCode, 10);

    // 2. Actualizar credenciales
    await prisma.extra_credencialesCliente.update({
      where: { cliente: c.cliente },
      data: { passwordHash, estadoCredencial: 'validado', debeCambiarClave: 'si', mailEnviado: true }
    });

    // 3. Admitir en el sistema
    await prisma.clientes.update({
      where: { identificador: c.cliente },
      data: { admitido: 'si', categoria: 'comun' }
    });

    // 4. Enviar email (y mostrar clave en consola por si falla)
    console.log(`\n=================================================`);
    console.log(`🔑 ATENCIÓN: Se generó la clave [${tempCode}] para ${c.email}`);
    console.log(`=================================================\n`);
    
    const nombre = c.clientes.personas?.nombre ?? 'Usuario';
    try {
      await sendTemporaryPasswordEmail(c.email, tempCode, nombre);
      console.log(`✅ Email de bienvenida enviado a ${c.email}.`);
    } catch (error) {
      console.error(`⚠️ Error al enviar email a ${c.email}. Por favor verifica las credenciales de correo o asegúrate de tener una contraseña de aplicación de Gmail. Detalle:`, (error as any).message);
    }
  }

  const args = process.argv.slice(2);
  const argPrecioBase = args.length > 0 ? parseFloat(args[0]) : 50000;
  const argComision = args.length > 1 ? parseFloat(args[1]) : 0.10; // 10% por defecto (0.10 en vez de 5000 si se asume porcentaje)

  // 2. Aceptar todas las solicitudes de venta
  // Le asignamos un precio base y comisión aleatorios como si un tasador lo hubiera hecho.
  const ventas = await prisma.extra_solicitudesVenta.findMany({ 
    where: { estado: { in: ['pendiente', 'aceptado'] } } 
  });
  for (const v of ventas) {
    await prisma.extra_solicitudesVenta.update({
      where: { identificador: v.identificador },
      data: { estado: 'aprobado', precioBase: argPrecioBase, comision: argComision }
    });
    console.log(`✅ Solicitud de venta ID ${v.identificador} aceptada (Precio Base: $${argPrecioBase} | Comisión: ${argComision * 100}%).`);
  }

  // 3. Verificar todos los métodos de pago (ej: tarjetas, transferencias, cheques)
  const metodos = await prisma.extra_metodosPago.findMany({ where: { estado: 'pendiente' } });
  for (const m of metodos) {
    await prisma.extra_metodosPago.update({
      where: { identificador: m.identificador },
      data: { estado: 'verificado' }
    });
    console.log(`✅ Método de pago ID ${m.identificador} (${m.tipo}) marcado como verificado.`);
  }

  console.log('\n🎉 ¡Todo ha sido aprobado y activado exitosamente!');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
