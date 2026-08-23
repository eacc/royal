# Royal Car — Gestión de Flota (v2)

App para llevar el control de mantenimientos de una flota de taxis:
cambios de aceite de motor, cambios de aceite/grasa de caja, y vencimientos
de documentos (AFOCAT, revisión técnica, extintor).

## Reglas de negocio

- **Aceite de motor**: se vence a los **5,000 km** o **1.5 meses** desde el
  último cambio — lo que ocurra primero.
- **Grasa de caja**: se vence a los **50,000 km** o cada **10 cambios de
  aceite de motor** — lo que ocurra primero.
- **AFOCAT / Revisión técnica / Extintor**: por fecha de vencimiento, con
  aviso 15 días antes.

Todo esto vive centralizado en `src/utils/constants.js` (los números) y
`src/utils/calculations.js` (la lógica). Si las reglas del negocio cambian,
solo hay que tocar esos dos archivos.

## Qué cambió respecto a la v1

**Bugs corregidos:**
- El contador `changesSinceGrease` (cambios de aceite desde la última grasa
  de caja) ya no se desincroniza al editar o borrar un registro del
  historial — ahora se recalcula desde el historial completo cada vez
  (`storageService._recomputeDerivedFields`).
- `km` se guarda siempre como número, no como string.
- El `setTimeout` de carga de autenticación ahora se limpia correctamente
  al desmontar (evita "set state en componente desmontado").
- `StorageService` ya no se re-instancia en cada render (`useMemo`).
- Los errores de Firestore (sin conexión, permisos, etc.) ahora se
  muestran al usuario con un toast en vez de fallar en silencio.

**Arquitectura:**
- `App.jsx` pasó de ~20 piezas de estado a ser un orquestador delgado.
- Cada modal maneja su propio estado de formulario.
- Hook `useTaxis` centraliza auth + suscripción a Firestore.
- El cálculo de estado de cada taxi (`calculateStatus`) se hace una sola
  vez por taxi y se reutiliza en las tarjetas, las estadísticas y el
  panel de vencimientos (antes se calculaba 2-3 veces).

**Mejoras de negocio nuevas:**
- **Panel de Próximos Vencimientos**: lista priorizada de toda la flota
  (vencidos primero, luego por menor margen), independiente de qué
  vehículo estés mirando.
- **Exportar reporte a Excel** (botón de descarga en el header): útil para
  mostrarle al dueño de la flota o llevarlo a inspección.
- Login con mensajes de error legibles en español.

## Setup

```bash
npm install
cp .env.example .env
# completa .env con las credenciales de tu proyecto Firebase
npm run dev
```

Si no configuras `.env`, la app funciona igual pero en modo local
(`localStorage`, sin login ni sincronización) — útil para probar la UI.

### Firestore

1. Copia el contenido de `firestore.rules` en Firebase Console → Firestore
   Database → Reglas. Esto asegura que cada usuario solo pueda ver sus
   propios datos.
2. Crea usuarios desde Firebase Console → Authentication → Users (método
   Email/Password).

### Deploy a GitHub Pages

Ver `DEPLOYMENT.md` — el proceso no cambió respecto a la v1.

```bash
npm run deploy
```

## Estructura

```
src/
  components/
    auth/LoginScreen.jsx
    common/        Modal, Toast, StatusBadge — genéricos
    vehicle/       TaxiCard + los 4 modales de formularios
    dashboard/     StatsPanel, UpcomingPanel
  hooks/
    useTaxis.js    auth + suscripción a Firestore
    useToast.js    notificaciones de éxito/error
  services/
    storageService.js   Firestore (con fallback a localStorage)
  utils/
    constants.js     números del negocio
    calculations.js  lógica de estados
    exportReport.js  exportar a Excel
    firebaseConfig.js
```

## Pendiente / ideas a futuro

- Notificaciones push reales (fuera de la app) requieren Cloud Functions +
  Firebase Cloud Messaging, lo cual necesita el plan Blaze (pago por uso)
  de Firebase. Quedó fuera de este alcance a propósito.
- Si el historial completo de un taxi se borra por completo, `currentKm` y
  `lastServiceKm` no se pueden "adivinar" de vuelta a los valores de
  creación — quedan en su último valor conocido. Es un caso extremo poco
  común (implicaría borrar todos los registros de un vehículo).
