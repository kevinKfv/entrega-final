import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const categoriasValidas = ['comun', 'especial', 'plata', 'oro', 'platino'];

async function main() {
  const args = process.argv.slice(2);
  const email = args[0];
  const nuevaCategoria = args[1]?.toLowerCase();

  if (!email || !nuevaCategoria) {
    console.error('❌ Uso correcto: npx ts-node subir-categoria.ts <email> <categoria>');
    console.error('   Categorías válidas: comun, especial, plata, oro, platino');
    console.error('   Ejemplo: npx ts-node subir-categoria.ts usuario@email.com oro');
    process.exit(1);
  }

  if (!categoriasValidas.includes(nuevaCategoria)) {
    console.error(`❌ Categoría inválida. Debe ser una de: ${categoriasValidas.join(', ')}`);
    process.exit(1);
  }

  const cred = await prisma.extra_credencialesCliente.findUnique({
    where: { email },
    include: { clientes: true },
  });

  if (!cred) {
    console.error(`❌ No se encontró ningún usuario con el correo: ${email}`);
    process.exit(1);
  }

  const categoriaAnterior = cred.clientes.categoria;

  await prisma.clientes.update({
    where: { identificador: cred.cliente },
    data: { categoria: nuevaCategoria },
  });

  console.log(`\n=================================================`);
  console.log(`⭐ ¡USUARIO ASCENDIDO CON ÉXITO!`);
  console.log(`=================================================`);
  console.log(`Email:     ${email}`);
  console.log(`Categoría: ${categoriaAnterior || 'comun'} -> ${nuevaCategoria.toUpperCase()}`);
  console.log(`=================================================\n`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
