import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const args = process.argv.slice(2);
  const email = args[0];

  if (!email) {
    console.error('❌ Por favor, proporciona un correo electrónico. Ejemplo: npx ts-node olvide-contrasena.ts usuario@email.com');
    process.exit(1);
  }

  const creds = await prisma.extra_credencialesCliente.findUnique({
    where: { email },
    include: { clientes: { include: { personas: true } } },
  });

  if (!creds) {
    console.error(`❌ El correo ${email} no existe en la base de datos.`);
    process.exit(1);
  }

  const tempCode = Math.random().toString(36).substring(2, 8).toUpperCase();
  const passwordHash = await bcrypt.hash(tempCode, 10);

  await prisma.extra_credencialesCliente.update({
    where: { cliente: creds.cliente },
    data: {
      passwordHash,
      debeCambiarClave: 'si',
    },
  });

  console.log(`\n=================================================`);
  console.log(`🔑 ATENCIÓN: Se generó nueva clave [${tempCode}] para ${email}`);
  console.log(`=================================================\n`);
  
  console.log(`✅ ¡Listo! Ahora el usuario debe iniciar sesión con esta clave y el sistema le pedirá cambiarla.`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
