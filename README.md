# Dinero Inteligente

Aplicación móvil para administrar finanzas personales y pequeños negocios.

## Configuración oficial
- Moneda principal: pesos colombianos (COP).
- Formato monetario: sin decimales y con puntos como separadores de miles. Ejemplo: $ 1.250.000.
- Diseño: minimalismo vibrante; violeta, verde lima, coral y azul tinta.
- Interfaz con iconos, tarjetas visuales y navegación sencilla.
- Privacidad prevista: propietario y personas autorizadas con permisos diferenciados.
- Saldos independientes: Personal y cada negocio registran sus propios ingresos, gastos y saldo.
- Inicio muestra también un saldo total consolidado que suma todos los ámbitos, sin mezclar sus movimientos.
- No se utilizan cuentas bancarias, billeteras ni transferencias dentro de la aplicación.

## Secciones
- Inicio
- Movimientos
- Explorar: Negocios, Ahorros, Calendario Financiero mensual, Presupuestos y metas, Estadísticas, Deudas, Informes, Asistente y Usuarios y permisos.
- Más: preferencias de moneda, apariencia y privacidad.

El Calendario Financiero ya permite programar compromisos mensuales y confirmarlos como movimientos reales. Otros módulos todavía están en planificación.

## Tecnología
- React Native + Expo
- TypeScript
- AsyncStorage en el prototipo inicial
- SQLite previsto para persistencia estructurada local
- Supabase previsto para autenticación, sincronización y permisos de servidor

## Ejecutar
1. Instalar Node.js LTS.
2. Ejecutar `npm install`.
3. Ejecutar `npx expo start`.
4. Abrir el proyecto con Expo Go en Android.

## Widget de Android
La app incluye un widget de pantalla de inicio llamado **Dinero Inteligente · Saldo**. Se puede anclar desde el botón de Inicio o manualmente desde el catálogo de Widgets de Android. Muestra el saldo total consolidado y se actualiza al registrar cambios en los movimientos. Al tocarlo, abre la aplicación. Requiere instalar una compilación Android que incluya el módulo nativo; no funciona en Expo Go.

## Estado actual
La aplicación incluye saldos separados para Personal y cada negocio, un total consolidado en Inicio, registro de ingresos y gastos, edición, eliminación, búsqueda y filtros locales. El módulo Negocios permite crear negocios, asignarles movimientos y consultar sus ingresos, gastos y resultado. El inventario maneja existencias en docenas y permite registrar ventas y compras por producto con actualización automática de stock. Los demás módulos están incorporados a la navegación y se implementarán por etapas.

Consulta `docs/PLAN_DE_DESARROLLO.md` para el plan de trabajo.


## Calendario Financiero Mensual
El calendario mensual permite programar ingresos y gastos para Personal o negocios, revisar la agenda de cada día y distinguir compromisos pendientes, vencidos y pagados. Los compromisos no afectan el saldo hasta que se confirman. Los aportes programados a Ahorros se vinculan con un gasto personal y un depósito en Ahorros. La información se guarda localmente en `di_planned_entries`.
