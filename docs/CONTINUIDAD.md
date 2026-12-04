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
- Persistencia de ahorros: AsyncStorage, clave di_savings; el saldo de Ahorros es independiente y no se suma al consolidado Personal + negocios.
- Plan: docs/PLAN_DE_DESARROLLO.md.
- README: README.md.
- Validación automática de TypeScript: workflow .github/workflows/typecheck.yml, ejecutado en GitHub Actions. Última ejecución: correcta (npm run typecheck).

## Implementado
- Saldos separados para Personal y cada negocio, más un saldo total consolidado calculado como la suma de todos los ámbitos.
- Registro, edición, eliminación con confirmación, búsqueda y filtros de movimientos.
- Formato COP sin decimales.
- Catálogo visual de módulos e iconos.
- Alta de negocios con nombre, guardado local y eliminación con confirmación.
- Asignación de ingresos y gastos a Personal/General o a un negocio.
- Cada ficha de negocio calcula sus ingresos, gastos y saldo propio a partir de sus movimientos asignados; estos no se mezclan con Personal.
- Inicio muestra el total consolidado y tarjetas separadas para Personal y cada negocio, con ingresos y gastos propios.
- Apartado Ahorros con tarjeta turquesa propia, saldo independiente, aportes, retiros e historial persistido localmente. Los retiros se validan contra el saldo de Ahorros; no afectan Personal ni negocios. Ahorros no se incluye en el saldo consolidado para no presentarlo como dinero operativo disponible.
- Acción Venta: abre un formulario específico para seleccionar producto y docenas, y calcular el total. Acción Compra: abre un formulario específico para seleccionar producto y docenas, calcula el costo y aumenta las existencias.
- Resumen de caja del día por negocio: calcula entradas, salidas y neto usando los movimientos registrados con la fecha local actual.
- Inventario local por negocio, persistido en AsyncStorage (`di_products`): crear, editar y eliminar productos; registrar existencias en docenas, costo por docena, precio de venta por docena y nivel mínimo en docenas; mostrar alerta visual cuando el stock sea igual o inferior al mínimo.
- Registro de ventas y compras de inventario por producto y cantidad entera de docenas. La venta calcula el total con el precio de venta por docena, crea un ingreso ligado al negocio y descuenta stock. La compra calcula el total con el costo por docena, crea un gasto ligado al negocio y aumenta stock.
- Cada venta y compra guarda una instantánea del producto, cantidad y precio/costo. Si se elimina una venta, las docenas se devuelven al inventario. Si se elimina una compra, se restan las docenas añadidas, siempre que el stock actual alcance para hacerlo sin quedar negativo. Estas operaciones no se editan como movimientos normales: se eliminan y se registran de nuevo.
- No se permite borrar un producto que tenga ventas o compras históricas, para conservar la trazabilidad y permitir ajustar el stock correctamente.
- Las ventas y compras se guardan como movimientos del negocio correspondiente; afectan su saldo independiente y también se incluyen en el total consolidado.
- No se permite eliminar un negocio mientras tenga movimientos asociados; primero deben reasignarse o eliminarse explícitamente para evitar mezclar sus saldos con Personal.
- El saldo total consolidado suma Personal y todos los negocios, pero los saldos individuales permanecen separados.
- La eliminación de un negocio queda bloqueada si existen movimientos asociados; no se reasignan automáticamente a Personal.

## Pendiente
- Implementar funciones internas de Presupuestos y metas, Estadísticas, Deudas, Informes, Asistente y Usuarios/permisos.
- Completar funcionalidades de Negocios: historial/cierre de caja diaria y alertas de reposición más avanzadas.
- Filtros por fecha, periodos y categorías personalizables.
- Pruebas funcionales manuales en Android, accesibilidad y seguridad. La comprobación estática de TypeScript ya se ejecuta automáticamente en GitHub Actions.
- Migrar AsyncStorage a SQLite y añadir autenticación/sincronización segura.
- Compilar y probar en Android. No afirmar que está probado hasta realizarlo.

## Último avance (2026-12-04)
- Se definió y aplicó la separación financiera: Personal y cada negocio tienen saldos independientes. Inicio presenta el saldo total consolidado y un desglose por ámbito con ingresos, gastos y saldo propio. La suma consolidada no mezcla ni reasigna movimientos.
- Se implementaron ventas y compras de inventario por docena: las ventas usan el precio de venta por docena, descuentan stock y crean ingresos del negocio; las compras usan el costo por docena, aumentan stock y crean gastos del negocio. Se validan cantidades y stock disponible.
- Las ventas y compras guardan datos históricos del producto, docenas y precio/costo. Al borrar una venta se restablece stock; al borrar una compra se resta stock si hay existencias suficientes. No se permite editar estas operaciones como movimientos normales ni eliminar productos con historial. Para corregirlas, se eliminan y se vuelven a registrar.
- Se incorporó inventario básico por negocio en `App.tsx`.
- Cada producto tiene nombre, existencias actuales expresadas en docenas, stock mínimo expresado en docenas y costo por docena en COP. La unidad comercial definida para esta tienda es la docena (12 jeans).
- Se puede agregar, editar y eliminar un producto desde la ficha de su negocio.
- El inventario se guarda localmente con AsyncStorage en `di_products`.
- La interfaz marca visualmente los productos cuyo stock es igual o inferior al mínimo.
- Las ventas por docena descuentan inventario y se reflejan como ingresos exclusivos del negocio. Las compras por docena aumentan inventario y se reflejan como gastos exclusivos del negocio.

## Forma de continuar en un chat nuevo
Abrir el repositorio y leer primero este archivo, README.md, docs/PLAN_DE_DESARROLLO.md y App.tsx. Respetar todas las decisiones obligatorias y continuar desde el estado real de la rama main. No volver a preguntar datos ya definidos. Antes de modificar App.tsx, recuperar su versión actual y su SHA; después de cada cambio, verificar el contenido actualizado. Explicar claramente qué está implementado y qué sigue pendiente.


## Ajuste de interfaz Android (2026-12-04)
- Se incorporó `react-native-safe-area-context` y `SafeAreaProvider` para respetar los márgenes seguros del dispositivo.
- El encabezado reserva espacio para la barra de estado superior; la navegación inferior y el botón flotante consideran el inset inferior del sistema.
- El contenido desplazable deja espacio adicional al final y los formularios respetan los márgenes superior e inferior.
- Objetivo: evitar que el contenido quede debajo de la barra superior o de los controles de navegación de Android. Pendiente confirmar visualmente en el teléfono del usuario tras instalar el APK recompilado.


## Widget Android de saldo (2026-12-04)
- Se incorporó `react-native-android-widget` con un proveedor nativo Android registrado mediante el config plugin de Expo.
- El widget `BalanceWidget` está diseñado en formato ancho 4×2, con fondo azul tinta, acento lima, saldo consolidado COP sin decimales y acción para abrir la app.
- `index.ts` registra el punto de entrada de Expo y el `widgetTaskHandler`; el manejador lee `di_movements` de AsyncStorage al agregar/actualizar el widget.
- `App.tsx` solicita actualizar el widget al cambiar ingresos o gastos y ofrece el botón **Anclar saldo en inicio**, que llama a la solicitud nativa de fijación de Android. Si el launcher no admite esa solicitud, muestra instrucciones para añadirlo desde el catálogo de Widgets.
- El widget presenta el saldo consolidado informativo (Personal + negocios); no combina ni modifica los saldos separados.
- Pendiente: ejecutar validación TypeScript y compilación APK, instalar el APK y confirmar visualmente la adición, la actualización tras registrar movimientos y la apertura de la app. No afirmar que está probado hasta verificarlo en el dispositivo.


## Ahorros independiente (2026-12-04)
- Se añadió Ahorros como módulo propio dentro de Explorar y como tarjeta turquesa separada en Inicio.
- La información se guarda en AsyncStorage con la clave `di_savings`, sin reutilizar movimientos personales o de negocios.
- Se registran aportes y retiros con concepto, fecha y valor en COP sin decimales. Los retiros no pueden superar el saldo ahorrado disponible.
- El saldo de Ahorros es independiente: no modifica Personal, ningún negocio ni el widget/saldo consolidado (que continúa representando Personal + negocios).
- Pendiente: validar TypeScript, generar un APK nuevo, instalarlo y probar aportes/retiros en Android. Metas de ahorro y edición/eliminación de registros quedan para una siguiente iteración.


## Transferencias Personal ↔ Ahorros (2026-12-04)
- La categoría `Ahorro` en un gasto personal crea un registro vinculado en `di_savings`: el gasto reduce Personal y el aporte incrementa Ahorros por el mismo importe.
- Desde Ahorros, un aporte genera el gasto personal vinculado; un retiro genera un ingreso personal vinculado. Ambos movimientos quedan enlazados mediante `movementId` para conservar trazabilidad.
- Se valida que los aportes no superen el saldo Personal y que los retiros no superen el saldo de Ahorros.
- Los movimientos de traslado vinculados no se editan de forma aislada. Al eliminar el movimiento se elimina también su registro de ahorro asociado, evitando saldos huérfanos.
- Los traslados no se pueden asignar a negocios. El saldo total y el widget siguen mostrando Personal + negocios; Ahorros queda reservado fuera del consolidado.


## Robustez de compilación Android (2026-12-04)
- La compilación APK del run 47409646064 falló por una limitación temporal HTTP 429 (Too Many Requests) al descargar `com.google.code.gson:gson:2.9.1` desde Maven Central; no fue un error de TypeScript ni de la lógica de la app.
- Se actualizó `.github/workflows/android-apk.yml` para usar caché de dependencias Gradle con `gradle/actions/setup-gradle@v4`, limitar workers a 2 y reintentar hasta 5 veces con pausas progresivas de 20, 40, 60 y 80 segundos.
- Se añadió `docs/CONTINUIDAD.md` a los paths que disparan el workflow Android, para que esta actualización genere una nueva compilación de verificación.
- Pendiente: comprobar el nuevo run, revisar que `assembleRelease` finalice y confirmar que el artefacto `dinero-inteligente-android` se haya subido antes de informar que el APK está disponible.


## Gestión independiente de saldo por negocio (2026-12-04)
- Se añadió una pantalla de administración para cada negocio, accesible desde su tarjeta en Inicio y desde el módulo Negocios.
- Cada pantalla muestra el saldo propio del negocio, ingresos, gastos, caja del día e historial filtrado exclusivamente por su `businessId`.
- Incluye acciones para registrar ingresos y gastos directamente vinculados al negocio. Tras guardar, la app vuelve a la pantalla de administración de ese mismo negocio.
- Las ventas y compras de inventario también regresan a la ficha financiera del negocio y continúan actualizando su saldo, historial y existencias.
- Se conservan las tarjetas de Inicio para Personal, cada negocio y Ahorros; el consolidado sigue siendo informativo y no mezcla los registros.
- Se mantiene el acceso existente a productos e inventario desde el listado de Negocios. Pendiente: verificar TypeScript y probar en Android los flujos de alta/edición/borrado y la separación de saldos.

- Navegación: al cambiar de sección o volver a entrar al módulo Negocios, se limpia la ficha seleccionada para que el usuario llegue al listado y elija el negocio que desea administrar.


## Identidad visual e icono de la aplicación (2026-12-04)
- Se generó un PNG de 256 × 256 px a partir del logo vectorial aprobado, optimizado para el paquete Android.
- `app.json` configura ese recurso como icono general de Expo y como imagen de primer plano del icono adaptativo Android, con fondo azul tinta `#202438`.
- El SVG maestro se conserva en `assets/dinero-inteligente-logo.svg`; el PNG de instalación está en `assets/dinero-inteligente-icon.png`.
- El icono nuevo se incorpora en la siguiente compilación nativa. Una instalación ya existente no cambia automáticamente su icono hasta instalar el APK recompilado.


## Versión estable de referencia (2026-12-04)
- El estado actual del proyecto en el commit `4639bf43525c729074cb9211d93b3b30cfa43bd3` queda identificado como **versión estable de referencia** para continuar el desarrollo.
- Incluye los módulos y decisiones funcionales documentados en este archivo, la administración de saldos independientes por negocio, Ahorros separado, inventario y operaciones por docena, widget Android de saldo, ajustes de áreas seguras e identidad visual configurada como icono Android.
- Esta designación significa punto de partida aprobado para futuras mejoras; no implica que todas las funciones estén probadas físicamente ni que el APK de este commit ya esté validado. Los cambios futuros deben conservar esta base y evitar regresiones.


## Cierre formal de caja por negocio (2026-12-04)
- Se añadió el registro de cierres diarios por negocio, persistido localmente en AsyncStorage con la clave `di_cash_closures`.
- Cada cierre conserva una fotografía del día: negocio, fecha, hora de cierre, entradas, salidas, resultado neto, cantidad e identificadores de movimientos incluidos.
- La pantalla de administración de cada negocio permite cerrar la caja del día y consultar hasta cinco cierres anteriores.
- Solo se permite un cierre por negocio y fecha. Los movimientos que se registren después del cierre no alteran la fotografía guardada y se advierte al usuario de esta condición.
- El cierre no crea ingresos ni gastos, no modifica el saldo del negocio y no afecta Personal, Ahorros ni otros negocios.
- Un negocio con cierres guardados no se puede eliminar para preservar su historial.
- Pendiente: pruebas manuales en Android y decidir más adelante si se requiere reapertura/corrección auditada de cierres.


## Calendario Financiero Mensual (2026-12-04)
- Se incorporó **Calendario Financiero** como módulo funcional dentro de Explorar. La vista principal es mensual, con navegación entre meses, selección de día y marcadores visuales para gastos, ingresos y compromisos pagados.
- Los compromisos se guardan localmente en AsyncStorage con la clave `di_planned_entries`. Cada registro conserva concepto, importe COP entero, fecha `YYYY-MM-DD`, tipo (ingreso/gasto), ámbito (Personal, Negocio o Ahorros), estado pendiente/pagado y referencia al movimiento generado.
- El resumen del mes muestra ingresos previstos, gastos previstos y cantidad de compromisos pendientes. Al seleccionar un día se consulta su agenda y se pueden programar nuevos compromisos.
- Programar un compromiso no crea movimientos ni modifica saldos. Al marcarlo como pagado se crea un movimiento real con la fecha programada y se actualiza exclusivamente Personal o el negocio seleccionado.
- Los aportes programados a Ahorros se manejan como gasto de Personal y depósito vinculado en Ahorros; se valida que el importe no supere el saldo Personal disponible.
- Los compromisos vencidos se identifican visualmente dentro de la app. La primera iteración utiliza avisos internos; notificaciones push/locales, recurrencias automáticas y edición de compromisos quedan para fases posteriores.
- Los compromisos pagados conservan su vínculo con el movimiento real. Si ese movimiento se elimina desde Movimientos, el compromiso vuelve a estado pendiente para evitar una marca de pago falsa.
- Pendiente: ejecutar validación TypeScript/Android Actions y pruebas manuales en el teléfono, especialmente calendario, persistencia, pagos por ámbito y sincronización con Ahorros.
