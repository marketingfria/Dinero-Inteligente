# Continuidad del proyecto — Dinero Inteligente

Este documento conserva las decisiones y el estado del proyecto para continuar el trabajo en otros chats.

## Identidad y objetivo
- Nombre: Dinero Inteligente.
- Aplicación móvil Android, inicialmente con React Native + Expo + TypeScript.
- Uso: finanzas personales y pequeños negocios.
- Idioma de interfaz y trabajo: español.
- Moneda obligatoria: pesos colombianos (COP), sin decimales; formato ejemplo: $ 1.250.000.
- Privacidad prevista: propietario y personas autorizadas con permisos diferenciados.

## Diseño aprobado
- Minimalista, moderno, visual y vibrante; no demasiado claro ni aburrido.
- Colores: violeta #7957F5, verde lima #B8E84B, coral #FF786E, fondo marfil #F4F2ED y azul tinta #202438.
- Usar iconos en la navegación y tarjetas.
- El usuario prefiere revisar cada módulo y quitar o modificar cualquier elemento que no le guste.

## Decisiones funcionales obligatorias
- Los saldos de Personal y de cada negocio deben mantenerse separados. Un movimiento personal solo afecta el saldo personal; un movimiento asignado a un negocio solo afecta ese negocio.
- Inicio debe mostrar un saldo total consolidado (Personal + todos los negocios), además de mostrar cada saldo individual por separado.
- NO implementar módulo de cuentas bancarias, billeteras ni transferencias.
- Cada gasto reduce únicamente el saldo de su ámbito; cada ingreso aumenta únicamente el saldo de su ámbito.
- Editar o eliminar movimientos debe recalcular los saldos del ámbito correspondiente y el total consolidado.
- El saldo consolidado es una suma informativa, no una cuenta ni una bolsa de dinero compartida.
- Persistencia local en el dispositivo; migración a SQLite prevista.
- Supabase se contempla para autenticación, sincronización y permisos, más adelante.

## Navegación actual
- Inicio: saldo total consolidado, ingresos/gastos totales, saldo personal separado, saldo individual de cada negocio y movimientos recientes.
- Movimientos: alta, edición, borrado, búsqueda, filtros por tipo y categoría.
- Explorar: catálogo de Negocios, Presupuestos y metas, Estadísticas, Deudas, Informes, Asistente y Usuarios y permisos.
- Más: preferencias visuales, moneda y privacidad.

## Estado técnico en GitHub
- Repositorio: https://github.com/marketingfria/Dinero-Inteligente
- Rama: main.
- App: App.tsx.
- Persistencia de movimientos: AsyncStorage, clave di_movements.
- Persistencia de negocios: AsyncStorage, clave di_businesses.
- Plan: docs/PLAN_DE_DESARROLLO.md.
- README: README.md.

## Implementado
- Saldos separados para Personal y cada negocio, más un saldo total consolidado calculado como la suma de todos los ámbitos.
- Registro, edición, eliminación con confirmación, búsqueda y filtros de movimientos.
- Formato COP sin decimales.
- Catálogo visual de módulos e iconos.
- Alta de negocios con nombre, guardado local y eliminación con confirmación.
- Asignación de ingresos y gastos a Personal/General o a un negocio.
- Cada ficha de negocio calcula sus ingresos, gastos y saldo propio a partir de sus movimientos asignados; estos no se mezclan con Personal.
- Inicio muestra el total consolidado y tarjetas separadas para Personal y cada negocio, con ingresos y gastos propios.
- Acción Venta: abre un formulario específico para seleccionar producto y docenas, y calcular el total. Acción Compra: abre el formulario general de gasto asignado al negocio; todavía no aumenta existencias automáticamente.
- Resumen de caja del día por negocio: calcula entradas, salidas y neto usando los movimientos registrados con la fecha local actual.
- Inventario local por negocio, persistido en AsyncStorage (`di_products`): crear, editar y eliminar productos; registrar existencias en docenas, costo por docena, precio de venta por docena y nivel mínimo en docenas; mostrar alerta visual cuando el stock sea igual o inferior al mínimo.
- Registro de ventas de inventario por producto y cantidad entera de docenas. La venta calcula el total con el precio por docena, crea un ingreso ligado al negocio y descuenta las docenas del stock.
- Cada venta guarda una instantánea del producto, cantidad y precio. Si se elimina la venta, las docenas se devuelven al inventario. Las ventas de inventario no se editan como movimientos normales: se eliminan (con devolución de stock) y se registran de nuevo.
- No se permite borrar un producto que tenga ventas históricas, para conservar la trazabilidad y permitir restaurar el stock.
- Las ventas y compras se guardan como movimientos del negocio correspondiente; afectan su saldo independiente y también se incluyen en el total consolidado.
- No se permite eliminar un negocio mientras tenga movimientos asociados; primero deben reasignarse o eliminarse explícitamente para evitar mezclar sus saldos con Personal.
- El saldo total consolidado suma Personal y todos los negocios, pero los saldos individuales permanecen separados.
- La eliminación de un negocio queda bloqueada si existen movimientos asociados; no se reasignan automáticamente a Personal.

## Pendiente
- Implementar funciones internas de Presupuestos y metas, Estadísticas, Deudas, Informes, Asistente y Usuarios/permisos.
- Completar funcionalidades de Negocios: historial/cierre de caja diaria, registro de compras que incremente automáticamente existencias y alertas de reposición más avanzadas.
- Filtros por fecha, periodos y categorías personalizables.
- Pruebas automáticas/manuales, accesibilidad y seguridad.
- Migrar AsyncStorage a SQLite y añadir autenticación/sincronización segura.
- Compilar y probar en Android. No afirmar que está probado hasta realizarlo.

## Último avance (2026-12-04)
- Se definió y aplicó la separación financiera: Personal y cada negocio tienen saldos independientes. Inicio presenta el saldo total consolidado y un desglose por ámbito con ingresos, gastos y saldo propio. La suma consolidada no mezcla ni reasigna movimientos.
- Se implementó el registro de ventas de inventario por docena: cada producto incluye precio de venta por docena; la venta calcula el importe, descuenta stock y crea un ingreso asignado al negocio. Se valida el stock disponible y se alerta al alcanzar el mínimo.
- Las ventas guardan datos históricos del producto, docenas y precio. Al borrar una venta se restablece el stock; no se permite editar una venta como movimiento normal ni eliminar un producto con ventas históricas. Para corregir una venta, se elimina y se vuelve a registrar.
- Se incorporó inventario básico por negocio en `App.tsx`.
- Cada producto tiene nombre, existencias actuales expresadas en docenas, stock mínimo expresado en docenas y costo por docena en COP. La unidad comercial definida para esta tienda es la docena (12 jeans).
- Se puede agregar, editar y eliminar un producto desde la ficha de su negocio.
- El inventario se guarda localmente con AsyncStorage en `di_products`.
- La interfaz marca visualmente los productos cuyo stock es igual o inferior al mínimo.
- La venta por docena ya descuenta inventario y se refleja como ingreso exclusivo del negocio.

## Forma de continuar en un chat nuevo
Abrir el repositorio y leer primero este archivo, README.md, docs/PLAN_DE_DESARROLLO.md y App.tsx. Respetar todas las decisiones obligatorias y continuar desde el estado real de la rama main. No volver a preguntar datos ya definidos. Antes de modificar App.tsx, recuperar su versión actual y su SHA; después de cada cambio, verificar el contenido actualizado. Explicar claramente qué está implementado y qué sigue pendiente.
