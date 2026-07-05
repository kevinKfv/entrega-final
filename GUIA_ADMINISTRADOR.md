# 🛠️ Guía de Comandos para Administradores

Dado que actualmente la aplicación no cuenta con un panel visual (Dashboard) para que los administradores aprueben cosas con botones, **todas las aprobaciones y revisiones se hacen ejecutando pequeños scripts (comandos) en el backend**.

> **⚠️ IMPORTANTE PARA RAILWAY**
> Recuerda que si quieres afectar la base de datos real (en producción), debes ir al archivo `backend/.env` y cambiar el `DATABASE_URL` temporalmente por la URL de Railway antes de ejecutar estos comandos. Luego puedes volver a poner el `localhost` para seguir desarrollando.

Para ejecutar cualquiera de estos comandos, abre tu consola, asegúrate de estar en la carpeta `backend` y usa `npx ts-node <nombre-del-script>`.

---

## 🔍 1. Ver qué hay pendiente
Si quieres saber si algún usuario se registró, si alguien subió un artículo para vender, o qué subastas hay, usa este comando. Te imprimirá en la consola una lista detallada de todo lo que espera aprobación.

```bash
npx ts-node check-pendings.ts
```

---

## ✅ 2. Aprobar Todo (Usuarios y Artículos)
Si viste que hay usuarios pendientes o artículos que alguien subió desde la app y quieres aprobarlos todos de golpe, usa este comando.
* **Usuarios:** Pasarán de estado `pendiente` a `activo`.
* **Artículos:** Pasarán de estado `pendiente` a `aprobado` (el script les asignará un precio base y comisión aleatorios y notificará al vendedor).

```bash
npx ts-node accept-all.ts
```

---

## 💰 3. Agregar / Aprobar Medios de Pago
Para que un usuario pueda pujar, necesita un medio de pago verificado. Este comando busca al usuario `demo@hammer.com` (o puedes editar el script para otros usuarios) y le agrega una tarjeta de crédito aprobada con suficiente límite.

```bash
npx ts-node dar-medios-de-pago.ts
```

---

## 🏛️ 4. Mandar a Subasta (Flujos de Negocio)
Una vez que el cliente acepta el precio que le pusiste a su artículo (desde la campanita de notificaciones de la app), el artículo queda `a_subastar`. Para meterlo en una subasta y catálogo real, tienes estos scripts:

* **Flujo completo automatizado:**
  Toma la primera solicitud aceptada por el cliente y le crea un catálogo y la mete a la subasta disponible.
  ```bash
  npx ts-node simular-flujo-completo.ts
  ```
* **Paso a paso (si quieres control):**
  - `npx ts-node paso2-tasar.ts`: Le pone precio a la solicitud de venta (similar a lo que hace accept-all).
  - `npx ts-node paso4-publicar.ts`: Lo mete al catálogo.

---

## ⏱️ 5. Control del Tiempo en Subastas
Cuando estás haciendo pruebas y no quieres esperar días o horas para que termine una subasta, puedes manipular el reloj de la base de datos:

* **Hacer que terminen en 1 minuto:**
  Busca las subastas abiertas y cambia su fecha de fin para que terminen en exactamente 60 segundos. (Asegúrate de quedarte en la app para ver quién gana).
  ```bash
  npx ts-node acelerar-tiempo.ts
  ```

* **Reabrir subastas que ya terminaron:**
  Si una subasta se cerró y quieres volver a probarla con más tiempo, este comando la vuelve a abrir y le da 30 minutos extras.
  ```bash
  npx ts-node paso6-reabrir-subastas.ts
  ```

---

## 🧪 6. Datos de Prueba Inteligentes
Scripts para inyectar y borrar datos sin romper nada.

* **Poblar la base de datos:**
  Crea usuarios, dueños, revisores, subastas abiertas y futuras de forma robusta para poder probar todo.
  ```bash
  npx ts-node seed-robusto.ts
  ```

* **Limpiar la base de datos:**
  Busca únicamente a los usuarios y artículos falsos que haya creado el script anterior y los borra cuidadosamente en orden. ¡Útil para limpiar Railway luego de probar!
  ```bash
  npx ts-node limpiar-pruebas.ts
  ```
