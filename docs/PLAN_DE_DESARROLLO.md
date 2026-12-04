# Plan de desarrollo

## Estructura funcional de la aplicación
- [x] Inicio con saldo general, ingresos, gastos y movimientos recientes.
- [x] Movimientos con registro, edición, eliminación, búsqueda y filtros.
- [x] Moneda COP sin decimales.
- [x] Navegación con iconos y diseño minimalista vibrante.
- [x] Catálogo visual de módulos: Negocios, Presupuestos y metas, Estadísticas, Deudas, Informes, Asistente y Usuarios y permisos.
- [x] Sección de configuración con preferencias de moneda, apariencia y privacidad.
- [x] Sin módulo de cuentas ni transferencias.
- [x] Saldos separados para Personal y cada negocio, con saldo total consolidado informativo en Inicio.
- [x] Primeras funciones de Negocios: crear/eliminar negocios y asociar movimientos.
- [x] Apartado Ahorros independiente con saldo, aportes, retiros, historial y tarjeta turquesa.
- [ ] Completar las funciones internas de cada módulo pendiente.

## Fase 1 — Finanzas básicas
- [x] Resumen de ingresos, gastos y saldo neto.
- [x] Registro local de ingresos y gastos.
- [x] Edición y eliminación de movimientos.
- [x] Búsqueda y filtros por tipo y categoría.
- [ ] Filtros por fecha y periodos.
- [x] Calendario Financiero mensual con programación de ingresos/gastos, agenda diaria, estados pendiente/pagado y saldos separados.
- [ ] Categorías personalizables y movimientos recurrentes.
- [ ] Notificaciones del calendario, recurrencias automáticas y edición avanzada de compromisos.

## Fase 2 — Negocios
- [x] Registro de negocios con saldos independientes de Personal y de los demás negocios.
- [x] Asignación de ingresos y gastos a Personal/General o a un negocio.
- [x] Inicio muestra el total consolidado y el desglose de saldo, ingresos y gastos por Personal y por negocio.
- [x] Resumen de ingresos, gastos y resultado por negocio.
- [x] Tarjeta de saldo individual y pantalla de administración por negocio con ingresos, gastos, caja diaria e historial propio.
- [x] Acciones rápidas para registrar ventas y compras desde cada negocio.
- [x] Resumen de caja diaria por negocio (entradas, salidas y neto del día).
- [x] Historial y cierre formal de caja diaria: cierres guardados por negocio y fecha, con fotografía de entradas, salidas, neto y movimientos incluidos.
- [x] Inventario por negocio: productos, existencias y mínimo en docenas, costo y precio de venta por docena.
- [x] Ventas por producto y docenas: cálculo del importe, validación de stock y descuento automático de existencias.
- [x] Historial de ventas con instantánea de producto/precio y devolución automática de docenas al borrar una venta.
- [x] Compras por producto y docenas: cálculo del costo, registro como gasto del negocio e incremento automático de existencias.
- [x] Anulación protegida de compras: resta las docenas añadidas solo si el stock disponible lo permite.
- [ ] Cuentas por cobrar y por pagar.

## Fase 3 — Planificación y análisis
- [ ] Presupuestos por categoría.
- [x] Saldo de Ahorros separado con transferencias vinculadas a Personal: los aportes descuentan Personal y los retiros regresan a Personal.
- [ ] Metas de ahorro (objetivos, importe objetivo y progreso).
- [ ] Estadísticas y comparativos.
- [ ] Informes exportables.

## Fase 4 — Colaboración y seguridad
- [ ] Autenticación.
- [ ] Invitaciones, roles y permisos granulares.
- [ ] Sincronización con Supabase.
- [ ] Registro de auditoría y respaldos.

## Fase 5 — Calidad y publicación
- [x] Widget Android grande para consultar y anclar el saldo consolidado en la pantalla de inicio; actualización al cambiar los movimientos y acceso a la app al tocarlo.
- [ ] Pruebas automatizadas y manuales del widget en el teléfono.
- [ ] Accesibilidad y seguridad.
- [ ] Migración de almacenamiento a SQLite.
- [ ] Compilación y distribución Android.

> Los módulos que aparecen como pendientes en la aplicación son una estructura de navegación y diseño; sus operaciones internas todavía deben desarrollarse y probarse.


### Calendario Financiero
- [x] Vista mensual navegable con marcadores por día y agenda del día seleccionado.
- [x] Programación local de gastos e ingresos para Personal o un negocio, sin descontar saldos antes de confirmar.
- [x] Confirmación de pago: crea el movimiento real y actualiza únicamente el ámbito asignado.
- [x] Aportes programados a Ahorros enlazados con un gasto de Personal.
- [ ] Notificaciones del sistema, pagos recurrentes automáticos y edición de compromisos.
