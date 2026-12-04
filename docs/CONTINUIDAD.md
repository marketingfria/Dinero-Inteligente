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
- Debe existir un único saldo general calculado como ingresos menos gastos.
- NO implementar módulo de cuentas bancarias, billeteras ni transferencias.
- Cada gasto reduce automáticamente el saldo general; cada ingreso lo aumenta.
- Editar o eliminar movimientos debe recalcular el saldo correctamente.
- Los movimientos pueden ser personales o asignarse a un negocio, sin crear saldos/cuentas bancarias separados.
- Persistencia local en el dispositivo; migración a SQLite prevista.
- Supabase se contempla para autenticación, sincronización y permisos, más adelante.

## Navegación actual
- Inicio: saldo general, totales de ingresos y gastos y movimientos recientes.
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
- Saldo único calculado con movimientos.
- Registro, edición, eliminación con confirmación, búsqueda y filtros de movimientos.
- Formato COP sin decimales.
- Catálogo visual de módulos e iconos.
- Alta de negocios con nombre, guardado local y eliminación con confirmación.
- Asignación de ingresos y gastos a Personal/General o a un negocio.
- Cada ficha de negocio calcula sus ingresos, gastos y resultado a partir de sus movimientos asignados.
- Acciones rápidas Venta y Compra: abren el formulario con tipo, concepto, categoría y negocio preseleccionados.
- Resumen de caja del día por negocio: calcula entradas, salidas y neto usando los movimientos registrados con la fecha local actual.
- Inventario local por negocio, persistido en AsyncStorage (`di_products`): crear, editar y eliminar productos; registrar existencias en docenas, costo por docena y nivel mínimo en docenas; mostrar alerta visual cuando el stock sea igual o inferior al mínimo.
- Las ventas y compras se guardan como movimientos ordinarios y actualizan el único saldo general.
- Eliminar un negocio conserva sus movimientos y los devuelve a Personal/General.
- Los movimientos de todos los ámbitos siguen sumándose al saldo general.

## Pendiente
- Implementar funciones internas de Presupuestos y metas, Estadísticas, Deudas, Informes, Asistente y Usuarios/permisos.
- Completar funcionalidades de Negocios: historial/cierre de caja diaria, integración de ventas con descuento automático de existencias y alertas de reposición más avanzadas.
- Filtros por fecha, periodos y categorías personalizables.
- Pruebas automáticas/manuales, accesibilidad y seguridad.
- Migrar AsyncStorage a SQLite y añadir autenticación/sincronización segura.
- Compilar y probar en Android. No afirmar que está probado hasta realizarlo.

## Último avance (2026-12-04)
- Se incorporó inventario básico por negocio en `App.tsx`.
- Cada producto tiene nombre, existencias actuales expresadas en docenas, stock mínimo expresado en docenas y costo por docena en COP. La unidad comercial definida para esta tienda es la docena (12 jeans).
- Se puede agregar, editar y eliminar un producto desde la ficha de su negocio.
- El inventario se guarda localmente con AsyncStorage en `di_products`.
- La interfaz marca visualmente los productos cuyo stock es igual o inferior al mínimo.
- Aún no se descuenta inventario automáticamente al registrar una venta; la siguiente integración debe permitir elegir el producto y la cantidad de docenas vendidas, y descontarlas del stock.

## Forma de continuar en un chat nuevo
Abrir el repositorio y leer primero este archivo, README.md, docs/PLAN_DE_DESARROLLO.md y App.tsx. Respetar todas las decisiones obligatorias y continuar desde el estado real de la rama main. No volver a preguntar datos ya definidos. Antes de modificar App.tsx, recuperar su versión actual y su SHA; después de cada cambio, verificar el contenido actualizado. Explicar claramente qué está implementado y qué sigue pendiente.
