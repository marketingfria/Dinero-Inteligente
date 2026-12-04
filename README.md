# Dinero Inteligente

Aplicación móvil para administrar finanzas personales y pequeños negocios.

## Configuración oficial
- Moneda principal: pesos colombianos (COP).
- Formato monetario: sin decimales y con puntos como separadores de miles. Ejemplo: $ 1.250.000.
- Diseño: minimalismo vibrante; violeta, verde lima, coral y azul tinta.
- Interfaz con iconos, tarjetas visuales y navegación sencilla.
- Privacidad prevista: propietario y personas autorizadas con permisos diferenciados.
- Saldo único general: ingresos menos gastos. No se utilizan cuentas bancarias, billeteras ni transferencias dentro de la aplicación.

## Secciones
- Inicio
- Movimientos
- Explorar: Negocios, Presupuestos y metas, Estadísticas, Deudas, Informes, Asistente y Usuarios y permisos.
- Más: preferencias de moneda, apariencia y privacidad.

Las secciones que muestran el estado de planificación son la estructura visual de módulos futuros; no representan funciones ya terminadas.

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

## Estado actual
La aplicación incluye saldo general calculado desde los movimientos, registro de ingresos y gastos, edición, eliminación, búsqueda y filtros locales. El módulo Negocios permite crear y eliminar negocios, asignarles movimientos y consultar sus ingresos, gastos y resultado. Los demás módulos están incorporados a la navegación y se implementarán por etapas.

Consulta `docs/PLAN_DE_DESARROLLO.md` para el plan de trabajo.
