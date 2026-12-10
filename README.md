# Student Life — Universidad de Pamplona

Aplicación móvil multiplataforma (**iOS y Android** con **Expo Go**) construida con **Expo Router**, **TypeScript estricto**, **React Native Reanimated**, **Zustand** y **Supabase** (PostgreSQL + Auth + Row Level Security).

---

## Funcionalidades Implementadas

### Sprint 1 — Acceso y Perfil (`HU-01` a `HU-03`)
- **HU-01 · Crear una cuenta:** Registro con validación en tiempo real (nombre, correo, contraseña con mostrar/ocultar, programa/carrera, semestre 1–10), detección de correos duplicados y feedback háptico.
- **HU-02 · Iniciar y cerrar sesión:** Login con persistencia de sesión (`AsyncStorage`), selector dinámico de tema **Claro (por defecto) / Oscuro** y cierre de sesión seguro.
- **HU-03 · Visualizar y editar perfil:** Visualización y edición de nombre, carrera, semestre y selector de avatar sincronizados con `public.profiles`.

### Sprint 2 — Organización Académica (`HU-04` a `HU-08`)
- **HU-04 · Registrar tareas académicas:** Modal nativo (`KeyboardAvoidingView`) para crear, editar y eliminar actividades (`Tarea`, `Clase`, `Examen`) con título, materia opcional, notas, fecha/hora, prioridad y recordatorio.
- **HU-05 · Definir fechas y prioridades:** Selector nativo compatible con iOS y Android (`@react-native-community/datetimepicker`) + accesos rápidos de fecha/hora y badges visuales de prioridad (`Alta`, `Media`, `Baja`).
- **HU-06 · Consultar calendario académico:** Calendario en español (`react-native-calendars`) con vista **Mensual / Semanal**, indicadores de color por tipo de actividad (`Tarea`, `Clase`, `Examen`), agenda del día y botón para agregar eventos en la fecha seleccionada.
- **HU-07 · Recibir recordatorios:** Notificaciones locales programadas con `expo-notifications` (`A la hora exacta`, `15 minutos antes`, `1 hora antes`, `1 día antes`), canal de alta prioridad en Android y reprogramación/cancelación automática al editar, completar o eliminar.
- **HU-08 · Marcar tareas como completadas:** Checkbox animado con `react-native-reanimated` y `expo-haptics`, actualización optimista + persistencia en Supabase (`is_completed`), distinción visual y barra de progreso en Inicio.

### Sprint 3 — Control Financiero (`HU-09` a `HU-12`)
- **HU-09 · Registrar ingresos:** Registro de ingresos con valor (`> 0`), fecha, descripción y categoría; actualización inmediata del dinero disponible.
- **HU-10 · Registrar gastos:** Registro de gastos con valor (`> 0`), fecha, descripción y categoría; descuento inmediato del dinero disponible.
- **HU-11 · Clasificar movimientos:** Categorías diferenciadas para ingresos y gastos con ícono/color y filtrado por tipo, buscador y categoría.
- **HU-12 · Establecer presupuesto:** Definición de monto límite y periodo (`Semanal`, `Quincenal`, `Mensual`) con barra de progreso y alertas visuales cuando el gasto se acerca (`>= 80%`) o supera (`>= 100%`) el límite.

### Sprint 4 — Resumen e Integración (`HU-13` a `HU-14`)
- **HU-13 · Consultar dinero disponible:** Resumen dinámico de ingresos, gastos y saldo disponible (`ingresos - gastos`) por periodo (`Semana`, `Quincena`, `Mes`, `Todo`) integrado en Finanzas e Inicio.
- **HU-14 · Consultar estadísticas y reportes:** Pantalla dedicada (`finance-reports.tsx`) con gráfico Donut SVG de gastos por categoría, porcentajes, desglose por periodo y coincidencia exacta con los movimientos registrados.

---

## Estructura del Proyecto

```text
src/
├── app/
│   ├── _layout.tsx                  # Tema, auth guard e inicializador de notificaciones
│   ├── index.tsx                    # Pantalla de carga inicial
│   ├── (auth)/                      # Welcome, Login, Register (Sprint 1)
│   └── (app)/
│       ├── _layout.tsx              # Stack autenticado + modal activity-form
│       ├── activity-form.tsx        # Crear / editar / eliminar actividad (HU-04, HU-05, HU-07)
│       └── (tabs)/
│           ├── _layout.tsx          # Bottom Tabs: Inicio, Académico, Calendario, Perfil
│           ├── index.tsx            # Inicio: resumen de progreso y entregas urgentes
│           ├── academic.tsx         # Lista completa con buscador y filtros
│           ├── calendar.tsx         # Calendario mensual/semanal y agenda diaria (HU-06)
│           └── profile.tsx          # Perfil del estudiante (HU-03)
├── features/
│   ├── auth/                        # Store y validaciones de acceso
│   ├── profile/                     # Servicio y tipos de perfil
│   └── academic/                    # Tipos, date-format, servicios CRUD/notificaciones, store, hook y UI
└── shared/                          # Cliente Supabase, paleta Claro/Oscuro y componentes base
```

---

## Base de Datos en Supabase

Ejecuta las migraciones en el **SQL Editor** de tu proyecto Supabase en orden:
1. `supabase/migrations/20261206000000_create_profiles_sprint1.sql`
2. `supabase/migrations/20261206010000_unique_profile_email.sql`
3. `supabase/migrations/20261207000000_create_academic_events_sprint2.sql`
4. `supabase/migrations/20261207010000_grant_authenticated_tables.sql`
5. `supabase/migrations/20261208000000_create_finance_sprint3.sql`

### Tabla `public.academic_events`
- Columnas: `id`, `user_id`, `title`, `description`, `subject`, `event_type` (`tarea | clase | examen`), `priority` (`alta | media | baja`), `due_date`, `is_completed`, `reminder_enabled`, `reminder_offset_minutes`, `notification_id`, `created_at`, `updated_at`.
- Índices: `(user_id, due_date)` y `(user_id, is_completed)`.
- Seguridad: **Row Level Security (RLS)** habilitado con políticas `SELECT`, `INSERT`, `UPDATE`, `DELETE` donde `(select auth.uid()) = user_id`.

---

## Variables de Entorno y Ejecución en Expo Go

1. Configura `.env` a partir de `.env.example`:
   ```env
   EXPO_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=tu-clave-anon
   ```
2. Instala dependencias y arranca el servidor:
   ```powershell
   npm install
   npx expo start
   ```
   *(Si usas redes distintas entre PC y celular, usa `npx expo start --tunnel ngrok`).*

---

## Guía de Prueba de Recordatorios Locales (HU-07)

1. Abre la app en **Expo Go** desde un teléfono físico iOS o Android (los simuladores de iOS y los navegadores web no entregan notificaciones del sistema igual que un dispositivo físico).
2. Toca **`+`** o **Nueva** en *Inicio*, *Académico* o *Calendario*.
3. Crea una actividad programada para **2 minutos en el futuro** (usando el selector de hora exacta).
4. Activa **Recordatorio local** y selecciona **A la hora exacta**.
5. Acepta el permiso de notificaciones cuando el sistema lo solicite y guarda la actividad.
6. Minimiza o mantén abierta la app: recibirás la notificación local programada en el dispositivo.
7. Prueba marcar la actividad como completada o eliminarla antes de la hora: el recordatorio programado se cancela automáticamente.
