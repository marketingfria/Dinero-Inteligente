# Dinero Inteligente

Aplicación móvil para administrar finanzas personales y pequeños negocios.

## Configuración oficial
- Moneda principal: pesos colombianos (COP).
- Formato monetario: sin decimales y con puntos como separadores de miles. Ejemplo: $ 1.250.000.
- Diseño: minimalismo vibrante; violeta, verde lima, coral y azul tinta.
- Privacidad: propietario y personas autorizadas con permisos diferenciados.

## Tecnología
- React Native + Expo
- TypeScript
- AsyncStorage en el prototipo inicial
- SQLite para persistencia estructurada en la siguiente iteración
- Supabase previsto para autenticación, sincronización y permisos de servidor

## Ejecutar
1. Instalar Node.js LTS.
2. Ejecutar `npm install`.
3. Ejecutar `npx expo start`.
4. Abrir el proyecto con Expo Go en Android.

## Estado
Primera base de aplicación: navegación principal, resumen de ingresos/gastos, registro de movimientos y persistencia local. Los datos iniciales son demostrativos. Cuentas, negocios, presupuestos, estadísticas, permisos y sincronización se implementarán por etapas.

Consulta `docs/PLAN_DE_DESARROLLO.md` para el plan de trabajo.
