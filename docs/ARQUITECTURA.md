# Arquitectura técnica

## Aplicación móvil
- Expo + React Native + TypeScript.
- Pantallas y navegación en la aplicación móvil.
- Componentes reutilizables para tarjetas, formularios, listas y gráficos.
- Estado de interfaz separado de la persistencia.

## Datos
- Prototipo: AsyncStorage para persistir movimientos localmente.
- Siguiente iteración: SQLite para datos relacionales locales y uso sin conexión.
- Nube: Supabase para autenticación, sincronización y base de datos.

## Seguridad
Los permisos se validarán en el servidor mediante políticas de acceso por usuario y espacio de trabajo. Ocultar controles en la interfaz no constituye autorización suficiente.
