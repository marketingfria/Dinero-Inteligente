# Modelo de datos previsto

- profiles: perfiles y preferencias.
- workspaces: espacio personal o espacio de negocio.
- workspace_members: relación de usuarios, roles y permisos.
- accounts: efectivo, bancos y billeteras.
- categories: categorías de ingresos y gastos.
- transactions: ingresos, gastos y transferencias.
- budgets: presupuestos por categoría y periodo.
- goals: metas de ahorro.
- businesses: información de cada negocio.
- products: catálogo de productos.
- inventory_movements: entradas, salidas y ajustes de existencias.
- debts: cuentas por cobrar y por pagar.
- audit_logs: historial de acciones relevantes.

Los importes se almacenarán como enteros en pesos colombianos. Las transferencias entre espacios tendrán referencias relacionadas para evitar duplicar ingresos o gastos en el consolidado.
