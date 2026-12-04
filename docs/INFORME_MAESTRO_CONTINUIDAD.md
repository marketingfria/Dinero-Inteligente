# INFORME MAESTRO DE CONTINUIDAD
## Proyecto: Dinero Inteligente
**Fecha de corte:** 4 de diciembre de 2026  
**Repositorio principal:** https://github.com/marketingfria/Dinero-Inteligente  
**Rama de trabajo:** `main`  
**Archivo principal de la aplicación:** `App.tsx`

> Este documento es el punto de recuperación del proyecto. Si se entrega a otro chat, se debe leer completo antes de proponer cambios o pedir al usuario que repita decisiones. El código de GitHub es la fuente de verdad; este informe explica el estado y las reglas para trabajar sobre él.

---

## 1. Resumen ejecutivo

**Dinero Inteligente** es una aplicación móvil Android para administrar finanzas personales y pequeños negocios. Está construida con React Native, Expo y TypeScript. Su prioridad es ofrecer saldos claros y separados, movimientos simples, administración de negocios, inventario por docenas, ahorros independientes y planificación mensual mediante un calendario financiero.

La aplicación ya cuenta con una base funcional amplia y una compilación Android release generada correctamente en GitHub Actions. La compilación no sustituye las pruebas físicas: todavía se debe instalar y revisar en el teléfono el comportamiento real de las pantallas, el widget, el icono y los flujos financieros.

### Estado general al corte
- Código fuente y documentación alojados en GitHub.
- Validación TypeScript automática: aprobada en la versión de código actual.
- Compilación APK Android: aprobada para el commit funcional del calendario.
- Artifact APK generado y disponible temporalmente en GitHub Actions.
- Pruebas físicas en dispositivo: pendientes de completar.
- Persistencia actual: AsyncStorage local; no hay sincronización entre dispositivos ni backend activo.
- Calendario mensual: implementado en su primera versión, sin recurrencias automáticas ni notificaciones del sistema.

---

## 2. Identidad, propósito y preferencias aprobadas

- **Nombre:** Dinero Inteligente.
- **Plataforma prioritaria:** Android.
- **Tecnología:** React Native + Expo + TypeScript.
- **Idioma de interfaz:** español.
- **Moneda:** pesos colombianos (COP), siempre sin decimales. Formato de referencia: `$ 1.250.000`.
- **Usuarios previstos:** propietario y personas autorizadas con permisos diferenciados. La autenticación y los permisos reales todavía no están implementados.
- **Público de uso:** finanzas personales y pequeños negocios.
- **Estilo visual:** minimalista, moderno, visual, colorido y vibrante; no excesivamente claro ni aburrido.
- **Paleta de referencia:** violeta `#7957F5`, verde lima `#B8E84B`, coral `#FF786E`, fondo marfil `#F4F2ED` y azul tinta `#202438`.
- **Preferencia de trabajo:** avanzar por módulos, preservar lo que ya funciona y permitir que el usuario revise y solicite cambios.

### Decisiones que no deben revertirse sin autorización
1. No mezclar los saldos personales con los saldos de los negocios.
2. El saldo total de Inicio es una suma informativa, no una cuenta común.
3. No implementar cuentas bancarias, billeteras ni transferencias bancarias.
4. Mantener COP sin decimales.
5. Los ahorros deben permanecer separados del dinero operativo.
6. El inventario de jeans se comercializa por docena, no por unidad individual.
7. No cargar movimientos, negocios ni productos de demostración en una instalación nueva; iniciar con datos vacíos y saldos en cero.
8. No eliminar ni reasignar automáticamente movimientos históricos al borrar negocios o productos.

---

## 3. Estructura funcional y navegación

La navegación principal inferior está organizada en:
- **Inicio:** resumen consolidado, desglose por ámbito y movimientos recientes.
- **Movimientos:** registro, edición, eliminación, búsqueda y filtros.
- **Explorar:** acceso a módulos.
- **Más:** ajustes y preferencias.

Módulos visibles en Explorar:
- Negocios.
- Ahorros.
- Calendario Financiero.
- Presupuestos y metas.
- Estadísticas.
- Deudas.
- Informes.
- Asistente.
- Usuarios y permisos.

No todos los módulos visibles están terminados. Negocios, Ahorros y Calendario Financiero tienen operaciones implementadas descritas en este documento. Presupuestos y metas, Estadísticas, Deudas, Informes, Asistente y Usuarios/permisos siguen pendientes o son estructuras de navegación.

---

## 4. Reglas contables: separación de saldos

### Personal y negocios
- Cada movimiento pertenece a Personal o a un negocio específico.
- Un ingreso aumenta solamente el saldo del ámbito al que se asigna.
- Un gasto reduce solamente el saldo del ámbito al que se asigna.
- El saldo de cada negocio se calcula con sus propios movimientos.
- El saldo Personal se calcula sin incorporar movimientos de negocios.
- Inicio presenta el total consolidado como suma informativa de Personal + todos los negocios.
- La suma consolidada no crea una bolsa compartida ni permite gastar dinero de un ámbito desde otro.
- Los negocios no se eliminan si tienen movimientos o cierres históricos; no se reasignan movimientos de forma automática.

### Ahorros
- Ahorros tiene su propio saldo y tarjeta turquesa.
- Un aporte a Ahorros se registra como gasto permanente de Personal, categoría Ahorro, y como depósito enlazado en el historial de Ahorros.
- Un retiro de Ahorros se registra como retiro en Ahorros y como ingreso de vuelta a Personal.
- Los aportes y retiros no afectan saldos de negocios.
- Ahorros no se suma al total consolidado Personal + negocios, para no contar dos veces el mismo dinero ni mostrarlo como dinero operativo disponible.
- Los movimientos enlazados se deben mantener sincronizados. No se debe editar o borrar una sola mitad de una transferencia interna.

### Moneda
Todos los importes se manejan como números enteros en COP. No introducir decimales ni formatos de otras monedas en la interfaz.

---

## 5. Funcionalidades implementadas

### 5.1 Finanzas básicas
- Registro de ingresos y gastos.
- Edición y eliminación con confirmación.
- Búsqueda por concepto/categoría.
- Filtros por tipo y categoría.
- Resumen de ingresos, gastos y saldo.
- Movimientos recientes.
- Persistencia local.
- Formato COP sin decimales.

### 5.2 Negocios y administración de saldos
- Crear negocios y evitar nombres duplicados sin distinguir mayúsculas/minúsculas.
- Tarjeta de saldo individual por negocio en Inicio.
- Pantalla de administración para cada negocio.
- Registrar ingresos y gastos directamente en el negocio.
- Consultar saldo, ingresos, gastos, caja del día e historial del negocio.
- Registrar ventas y compras desde su ficha.
- Los movimientos del negocio no modifican el saldo Personal.

### 5.3 Cierre formal de caja por negocio
- Se puede guardar un cierre por negocio y fecha.
- El cierre conserva una fotografía de ingresos, gastos, neto, cantidad de movimientos e identificadores de movimientos incluidos.
- Un cierre no crea movimientos ni modifica saldos.
- Los movimientos posteriores no deben alterar el cierre histórico.
- Se conserva historial de cierres.
- Un negocio con cierres históricos no se puede borrar.

### 5.4 Ahorros
- Saldo independiente.
- Aportes y retiros.
- Historial de operaciones.
- Aportes vinculados a un gasto Personal categoría Ahorro.
- Retiros vinculados a un ingreso de vuelta a Personal.
- Validación de saldo suficiente para retirar o aportar.
- Tarjeta de Ahorros en Inicio y acceso desde Explorar.

### 5.5 Inventario por docenas
- Inventario separado por negocio.
- Crear, editar y eliminar productos bajo reglas de trazabilidad.
- Campos: nombre, existencias en docenas, mínimo en docenas, costo por docena y precio de venta por docena.
- Alerta visual cuando las existencias llegan al mínimo o quedan por debajo.
- **Regla comercial obligatoria:** una docena equivale a 12 jeans; la unidad de compra/venta del sistema es la docena.
- No convertir el formulario comercial a venta por unidades sin una decisión expresa del usuario.

### 5.6 Ventas de inventario
- Cada venta registra un producto por operación.
- Formulario con producto, cantidad entera de docenas y precio de venta por docena.
- Calcula el total, valida cantidad y stock, descuenta existencias.
- Crea un ingreso categoría Ventas asociado al negocio.
- Guarda instantánea del nombre, cantidad y precio para historial.
- Si se elimina la venta, devuelve las docenas al inventario.
- Las ventas de inventario no se editan como movimientos ordinarios: se eliminan y se registran de nuevo.

### 5.7 Compras de inventario
- Cada compra registra un producto por operación.
- Formulario con producto, cantidad entera de docenas y costo por docena.
- Aumenta existencias y crea gasto categoría Compras asociado al negocio.
- Guarda instantánea de producto, cantidad y costo.
- La compra no cambia automáticamente el costo maestro del producto.
- Al anular una compra, se resta el stock añadido solo si hay existencias suficientes; se bloquea la anulación si provocaría stock negativo.
- No se permite borrar productos con compras o ventas históricas.

### 5.8 Calendario Financiero Mensual
- Módulo integrado en Explorar.
- Vista mensual navegable con flechas para cambiar de mes.
- Selección de un día y lista de compromisos asociados.
- Marcadores visuales por día para gastos, ingresos y compromisos pagados.
- Resumen del mes: ingresos previstos, gastos previstos y cantidad de pendientes.
- Programación de concepto, importe entero COP, fecha, tipo y ámbito.
- Ámbitos disponibles: Personal, un negocio específico o Ahorros.
- Estados: pendiente, pagado y vencido (vencido se calcula visualmente para compromisos pendientes cuya fecha ya pasó).
- Programar no modifica ningún saldo.
- Al confirmar un compromiso como pagado, se crea un movimiento real con la fecha programada y se marca el compromiso como pagado.
- Un compromiso de negocio actualiza solo ese negocio.
- Un compromiso Personal actualiza solo Personal.
- Un aporte programado a Ahorros se registra como gasto Personal categoría Ahorro y depósito enlazado en Ahorros, con validación de saldo Personal.
- El compromiso pagado mantiene referencia al movimiento generado. Si el movimiento se elimina desde Movimientos, el compromiso vuelve a pendiente para no conservar un estado pagado falso.
- Los datos se guardan localmente.

**Limitaciones conocidas de esta primera versión del calendario:**
- No hay recurrencias automáticas.
- No hay notificaciones del sistema ni push; los vencimientos se muestran dentro de la app.
- No hay edición avanzada de compromisos programados.
- La acción de confirmar se presenta como “Marcar pagado”; revisar texto para ingresos y considerar “Marcar recibido” como mejora de interfaz.
- Probar especialmente fechas locales, cambio de mes, persistencia, pagos duplicados, borrado de movimientos vinculados y aportes a Ahorros.
- Los pagos confirmados no deben generar un segundo movimiento si el usuario vuelve a pulsar la acción.

---

## 6. Widget Android, icono y diseño del dispositivo

### Widget Android de saldo
- Widget nativo Android llamado `BalanceWidget`.
- Diseñado para anclar en la pantalla de inicio.
- Muestra saldo consolidado Personal + negocios.
- Se actualiza al cambiar movimientos.
- Al tocarlo, abre la aplicación.
- Implementación con `react-native-android-widget`.
- El widget no debe sumar Ahorros al saldo consolidado.

### Icono
- Icono PNG configurado en `app.json` como icono de Expo y adaptive icon de Android.
- Fondo azul tinta `#202438`.
- SVG maestro conceptual: `assets/dinero-inteligente-logo.svg`.
- PNG de icono: `assets/dinero-inteligente-icon.png`.
- La configuración está en el repositorio; confirmar su apariencia instalando el APK en el teléfono.

### Safe area
- La app utiliza `SafeAreaProvider` y `useSafeAreaInsets` de `react-native-safe-area-context`.
- Se han añadido márgenes para evitar que cabecera, contenido, modales, FAB y navegación queden ocultos por la barra de estado o controles del sistema Android.
- Revisar en dispositivo físico con diferentes tamaños de pantalla y navegación por gestos/botones.

---

## 7. Arquitectura técnica y persistencia

### Stack actual
- Expo SDK 54.
- React Native 0.81.4.
- React 19.1.0.
- TypeScript 5.9.
- AsyncStorage 2.2.0.
- react-native-safe-area-context ~5.6.0.
- react-native-android-widget ^0.26.0.
- Punto de entrada: `index.ts`.
- Pantalla y lógica principal: `App.tsx`.

### Claves de almacenamiento local conocidas
| Clave AsyncStorage | Datos |
|---|---|
| `di_movements` | Ingresos y gastos, ventas y compras representadas como movimientos |
| `di_businesses` | Negocios |
| `di_products` | Productos e inventario |
| `di_savings` | Aportes y retiros de Ahorros |
| `di_cash_closures` | Cierres formales de caja |
| `di_planned_entries` | Compromisos programados en Calendario |

Los datos se guardan en el dispositivo donde se utiliza la app. No hay respaldo cloud ni sincronización multiusuario implementados.

### Modelo conceptual principal
- `Movement`: movimiento de ingreso o gasto; puede incluir `businessId`, `saleItems`, `purchaseItems` y referencias enlazadas.
- `Business`: negocio con identificador, nombre y fecha de creación.
- `Product`: producto con `businessId`, nombre, stock, mínimo, costo y precio por docena.
- `SaleItem`: instantánea de producto, docenas vendidas y precio por docena.
- `PurchaseItem`: instantánea de producto, docenas compradas y costo por docena.
- `SavingsMovement`: depósito/retiro con referencia opcional al movimiento de Personal.
- `CashClosure`: fotografía histórica de caja por negocio y fecha.
- `PlannedEntry`: compromiso programado con tipo, ámbito, fecha, estado y referencia al movimiento real al confirmarse.

Consultar `docs/MODELO_DE_DATOS.md` y el código vigente antes de cambiar tipos o relaciones. Este resumen conceptual no reemplaza los tipos reales del repositorio.

---

## 8. Repositorio y archivos importantes

Repositorio: https://github.com/marketingfria/Dinero-Inteligente

Archivos principales:
- `App.tsx`: lógica y UI principal.
- `BalanceWidget.tsx`: UI del widget Android.
- `widget-task-handler.tsx`: cálculo y actualización del widget.
- `index.ts`: registro de la app y del widget.
- `app.json`: configuración Expo, icono y widget.
- `package.json`: dependencias y scripts.
- `assets/dinero-inteligente-logo.svg`: logo vectorial.
- `assets/dinero-inteligente-icon.png`: icono configurado.
- `.github/workflows/android-apk.yml`: compilación APK.
- `.github/workflows/typecheck.yml`: validación TypeScript.
- `README.md`: presentación general.
- `docs/ARQUITECTURA.md`: arquitectura técnica.
- `docs/MODELO_DE_DATOS.md`: modelo de datos previsto.
- `docs/PLAN_DE_DESARROLLO.md`: lista de funciones y fases.
- `docs/CONTINUIDAD.md`: notas acumuladas de continuidad.
- Este archivo: `docs/INFORME_MAESTRO_CONTINUIDAD.md`.

---

## 9. Versiones y commits de referencia

### Baseline estable aprobado
- Commit: `4639bf43525c729074cb9211d93b3b30cfa43bd3`.
- Designación registrada en documentación mediante commit `c8982418974d7475f6e0b4eec4f7a2a73ded8709`.
- Es el punto de partida aprobado por el usuario antes de las mejoras posteriores.
- No confundir “baseline estable aprobado” con una versión formal publicada ni con una garantía de que todas las funciones hayan sido probadas físicamente.

### Estado funcional actual del código
- Commit de implementación del Calendario Financiero: `12908dd4114ceca386ed7b82b7223dd74abf471d`.
- Commit posterior que ajustó selección de mes y trazabilidad al eliminar un movimiento pagado: `2a5f2ae7008cd3a406a081a7f75549912f6ffc62`.
- Los commits posteriores de documentación actualizaron README, plan y continuidad. El HEAD de `main` al redactar este informe es `38f8105a475b8f9a81f8a29842a64acb71d8ff48`.
- Antes de editar, volver a consultar el HEAD actual de `main`; no asumir que estos SHA siguen siendo la punta de la rama en futuras fechas.

---

## 10. Estado de validación y APK

### TypeScript
- Workflow: **TypeScript validation**.
- Validación reportada como exitosa para el código del calendario (run `47437440262`) y también para los commits de documentación posteriores.
- Resultado de validación no equivale a pruebas funcionales en teléfono.

### APK Android
- Workflow: **Android APK**.
- Run exitoso: `47437440369`.
- Commit compilado: `2a5f2ae7008cd3a406a081a7f75549912f6ffc62`.
- Job: **Build installable APK**, todos los pasos completados con éxito, incluido `Build release APK` y `Upload APK`.
- Artifact: `dinero-inteligente-android`.
- Tamaño reportado: 25.821.727 bytes.
- Fecha de creación: 4 de diciembre de 2026.
- Expiración del artifact: 18 de diciembre de 2026 (14 días de retención).
- Página del run: https://github.com/marketingfria/Dinero-Inteligente/actions/runs/47437440369

**Importante:** el APK se compiló y se subió como artifact correctamente. No se ha confirmado todavía que se haya instalado y probado en un teléfono físico. Para descargarlo, abrir el run de GitHub Actions, entrar en Artifacts, descargar `dinero-inteligente-android`, extraer el ZIP e instalar el APK. El artifact temporal puede expirar; se puede lanzar una nueva compilación desde Actions si ya no está disponible.

---

## 11. Pendientes priorizados

### Prioridad 1 — Prueba real de Android
1. Instalar el APK en el dispositivo.
2. Revisar icono, apertura, safe area y navegación.
3. Crear ingreso y gasto personal y confirmar saldos.
4. Crear un negocio, registrar ingresos/gastos y comprobar aislamiento.
5. Crear producto e inventario en docenas; probar compra, venta, anulación y stock.
6. Probar aportes y retiros de Ahorros y revisar enlaces.
7. Probar cierre de caja y verificar que no modifica saldos.
8. Probar Calendario: crear compromisos, cambiar de mes, cerrar/reabrir app, marcar pagado, verificar saldo y borrar el movimiento enlazado.
9. Anclar widget y comprobar actualización del saldo.
10. Corregir errores encontrados antes de añadir más módulos.

### Prioridad 2 — Completar calendario
- Notificaciones locales del sistema con permisos Android.
- Repeticiones semanales, quincenales, mensuales y anuales, con diseño que genere ocurrencias sin duplicar movimientos.
- Edición de compromisos pendientes.
- Diferenciar acción “Marcar pagado” para gastos y “Marcar recibido” para ingresos.
- Filtros por Personal, negocio y Ahorros.
- Considerar recordatorios configurables.

### Prioridad 3 — Módulos financieros
- Presupuestos por categoría y periodo.
- Metas de ahorro y progreso.
- Estadísticas y comparativos.
- Deudas por cobrar y por pagar.
- Informes exportables.

### Prioridad 4 — Persistencia y colaboración
- Migrar con cuidado de AsyncStorage a SQLite, preservando datos existentes.
- Diseñar autenticación y sincronización cloud.
- Roles y permisos para propietario y usuarios autorizados.
- Auditoría y respaldos.
- No habilitar colaboración real hasta implementar autorización segura en servidor.

### Prioridad 5 — Calidad y publicación
- Pruebas automatizadas y manuales.
- Accesibilidad.
- Pruebas del widget en diferentes lanzadores/tamaños.
- Proceso de publicación/distribución Android.
- Documentar cada migración y decisión importante.

---

## 12. Reglas para cualquier asistente o desarrollador que retome el proyecto

1. Leer primero este informe y después `docs/CONTINUIDAD.md`, `README.md`, `docs/PLAN_DE_DESARROLLO.md`, `docs/ARQUITECTURA.md` y `docs/MODELO_DE_DATOS.md`.
2. Consultar el estado actual de la rama `main` y descargar los archivos actuales antes de editar. Este informe puede quedar desactualizado.
3. No reconstruir la app desde cero ni reemplazar `App.tsx` por una demo.
4. No borrar funciones ya implementadas ni cambiar reglas contables sin autorización.
5. Hacer cambios pequeños, verificables y compatibles con datos guardados en AsyncStorage.
6. Si se cambia un tipo o una clave de almacenamiento, diseñar compatibilidad/migración para instalaciones existentes.
7. No asumir que una prueba pasó: consultar los resultados reales de GitHub Actions.
8. No decir que el APK está listo si no existe un artifact vigente.
9. No afirmar que una función está probada físicamente sin confirmación.
10. Actualizar este informe, `docs/CONTINUIDAD.md` y `docs/PLAN_DE_DESARROLLO.md` cuando se incorpore una función importante.
11. Preservar el diseño aprobado y las reglas de separación de saldos.
12. Antes de borrar datos, productos, negocios o movimientos, revisar referencias históricas y relaciones vinculadas.

---

## 13. Mensaje de recuperación para iniciar otro chat

Copia y entrega el siguiente mensaje junto con este informe:

> Vamos a continuar el desarrollo de mi aplicación **Dinero Inteligente**. Este documento es el informe maestro de continuidad. Primero lee el informe completo y consulta el repositorio https://github.com/marketingfria/Dinero-Inteligente, especialmente la rama main y los archivos App.tsx, README.md, docs/CONTINUIDAD.md y docs/PLAN_DE_DESARROLLO.md. Verifica cuál es el estado real más reciente antes de hacer cambios.
>
> No empieces desde cero. Conserva todas las funciones, decisiones y reglas ya implementadas. Los saldos de Personal, cada negocio y Ahorros deben permanecer separados; el total consolidado es solo informativo. La moneda es COP sin decimales. El inventario de jeans se maneja por docenas. El Calendario Financiero es mensual y programar un compromiso no debe modificar el saldo hasta confirmar el pago.
>
> Primero dime en qué estado real está el proyecto, qué validaciones y APK existen, y cuál es el siguiente paso más seguro. Después continúa desde la versión vigente, sin pedirme que repita información que ya aparece en el informe.

---

**Fin del informe maestro.**  
**Fuente de verdad del código:** rama `main` del repositorio GitHub.  
**Este informe debe actualizarse cuando cambien el código, el estado de compilación o las decisiones del usuario.**
