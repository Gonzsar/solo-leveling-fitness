# Solo Leveling Fitness — Documento de diseño

**Fecha:** 2026-04-26
**Tipo:** PWA personal (single-user)
**Estado:** Diseño aprobado, listo para implementación

---

## 1. Resumen ejecutivo

Aplicación PWA personal que convierte la rutina de gimnasio y los hábitos saludables del usuario en un sistema de progresión RPG inspirado en *Solo Leveling*. Funciona offline, instalable en celular y PC, datos privados en el dispositivo.

**Objetivo del usuario**: perder grasa + ganar músculo, llegar de 99kg a 80kg en ~9 meses, manteniendo la motivación a través de mecánicas de videojuego (niveles, stats, rangos, logros, bosses, notificaciones).

**Uso**: exclusivamente personal, no se distribuye, no requiere login ni cuenta.

---

## 2. Perfil del usuario

| Campo | Valor |
|-------|-------|
| Edad | 21 años |
| Sexo | Masculino |
| Altura | 182 cm |
| Peso inicial | 99 kg |
| IMC inicial | 29.9 (sobrepeso límite obesidad) |
| Nivel de actividad | Sedentario |
| Peso objetivo | 80 kg (IMC saludable) |
| Calorías diarias | 1950 kcal (déficit moderado de 500 kcal sobre TDEE de 2433) |
| Proteína objetivo | 160 g/día (2g × 80kg) |
| Días de gym | Lun / Mié / Vie |
| Duración por sesión | 60-90 min |
| Gimnasio | STARPLUS (gym completo, todo el equipamiento) |
| Lesiones | Ninguna |

---

## 3. Arquitectura técnica

### 3.1 Stack

- **Framework**: React 18 + TypeScript
- **Build**: Vite
- **Estilos**: Tailwind CSS + Google Fonts (Rajdhani primario, Cormorant Garamond italic para frases poéticas)
- **Animaciones**: Framer Motion
- **Estado global**: Zustand (liviano, sin boilerplate)
- **Persistencia**: IndexedDB vía Dexie.js
- **PWA**: vite-plugin-pwa (genera service worker, manifest, instalable)
- **Hosting**: Vercel (gratis, deploy con git push, dominio propio)
- **Backup**: export/import JSON manual desde Settings

### 3.2 Decisiones arquitectónicas clave

- **Local-first**: todos los datos viven en IndexedDB del dispositivo. Cero cuentas, cero login, cero servidor backend.
- **Offline-first**: la app funciona sin internet después del primer load. Service worker cachea todo.
- **Privacidad**: las fotos del check-in mensual nunca salen del dispositivo.
- **Backup**: se exporta un `.json` único que el usuario puede guardar en Drive/Dropbox/email manualmente.
- **Sin tests automatizados** en MVP (proyecto personal, alcance acotado, costo > beneficio). Testing manual durante desarrollo.

### 3.3 Estructura de carpetas

```
sololevelingapp/
├── public/
│   ├── icons/                 # PWA icons (varios tamaños)
│   ├── sounds/                # 8 efectos de sonido preloaded
│   ├── exercises/             # GIFs de ejercicios (~80 archivos)
│   └── manifest.webmanifest
│
├── src/
│   ├── App.tsx
│   ├── main.tsx
│   │
│   ├── components/
│   │   ├── system/            # Componentes estilo "System notification"
│   │   │   ├── SystemNotification.tsx
│   │   │   ├── SystemAlert.tsx     # cinemáticas (level up, etc.)
│   │   │   ├── SystemMessage.tsx   # frases del Sistema
│   │   │   ├── XPBar.tsx
│   │   │   └── FloatingXP.tsx      # números que suben
│   │   ├── shadow/            # Sombra del Cazador
│   │   │   ├── ShadowAvatar.tsx
│   │   │   └── shadowAnimations.ts
│   │   ├── missions/
│   │   ├── stats/
│   │   ├── workout/
│   │   ├── achievements/
│   │   └── ui/                # botones, modales, inputs, etc.
│   │
│   ├── screens/
│   │   ├── HomeScreen.tsx
│   │   ├── WorkoutScreen.tsx
│   │   ├── StatsScreen.tsx
│   │   ├── AchievementsScreen.tsx
│   │   ├── CalendarScreen.tsx
│   │   ├── BossScreen.tsx
│   │   ├── ChartsScreen.tsx
│   │   └── SettingsScreen.tsx
│   │
│   ├── game/                  # Toda la lógica RPG (funciones puras)
│   │   ├── xp.ts              # fórmula de XP/nivel
│   │   ├── stats.ts           # fórmulas de los 4 stats
│   │   ├── rank.ts            # rangos E→Monarca
│   │   ├── streak.ts          # rachas y bonus
│   │   ├── penalties.ts       # pérdida de XP por faltar
│   │   ├── achievements.ts    # tracking + desbloqueo
│   │   ├── mastery.ts         # maestrías por ejercicio
│   │   ├── boss.ts            # generación + resolución del Boss mensual
│   │   └── plan.ts            # plan de ejercicios y progresión
│   │
│   ├── db/
│   │   ├── schema.ts          # Tablas Dexie
│   │   └── repository.ts      # Queries de alto nivel
│   │
│   ├── store/                 # Zustand stores
│   │   ├── playerStore.ts     # nivel, XP, stats, rango
│   │   ├── missionsStore.ts
│   │   ├── workoutStore.ts
│   │   └── settingsStore.ts
│   │
│   ├── theme/
│   │   ├── tokens.ts          # colores, glow, espaciados
│   │   └── animations.ts      # configs Framer Motion
│   │
│   ├── data/                  # Catálogos hardcodeados
│   │   ├── exercises.ts       # ~80 ejercicios con info + alternativas
│   │   ├── achievements.ts    # 180 logros
│   │   ├── weeklyMissions.ts  # 150 misiones semanales
│   │   ├── systemMessages.ts  # ~150 frases del Sistema
│   │   ├── stretchRoutines.ts # 3 rutinas de movilidad
│   │   └── workoutPlan.ts     # 3 días de gym
│   │
│   ├── hooks/                 # custom React hooks
│   ├── utils/
│   └── types/                 # TypeScript types globales
│
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── vite.config.ts
└── README.md
```

---

## 4. Modelo de datos (IndexedDB)

### Tablas principales

```typescript
// Player: 1 sola fila (singleton)
Player {
  id: 1
  level: number
  totalXP: number
  currentXP: number              // XP en el nivel actual
  rank: 'E'|'D'|'C'|'B'|'A'|'S'|'MONARCA'
  stats: { strength, vitality, agility, discipline }
  startWeight: number
  currentWeight: number
  targetWeight: number
  height: number
  age: number
  startDate: Date
  monarchUnlocked: boolean       // tema visual
}

// DailyLog: 1 fila por día
DailyLog {
  date: string                   // YYYY-MM-DD
  missionsCompleted: string[]    // IDs de misiones cumplidas
  caloriesIn: number | null
  steps: number
  waterMl: number
  sleepHours: number | null
  mood?: string
  isGymDay: boolean
  gymSessionId?: string          // ref a WorkoutSession
  xpEarnedToday: number
  streakDay: number              // qué día de racha era
  perfect: boolean               // todas las misiones core ✓
  used_dungeon_pass: boolean
  used_sick_day: boolean
}

// WorkoutSession: 1 fila por entrenamiento completado
WorkoutSession {
  id: string
  date: Date
  dayName: string                // "Forjar Acero" / "Pilares de Titán" / "Caza al Reloj"
  durationMinutes: number
  exercises: ExerciseLog[]
  totalKgMoved: number
  prsSet: PR[]
  xpEarned: number
  warmupDone: boolean
  cooldownDone: boolean
  photoTaken: boolean
}

ExerciseLog {
  exerciseId: string
  swappedFrom?: string           // si fue cambiado
  sets: { weight: number, reps: number, completed: boolean }[]
}

// PR (Personal Record): se guarda cuando se rompe
PR {
  exerciseId: string
  weight: number
  reps: number
  date: Date
}

// WeeklyMission: el assignment de la semana
WeeklyMission {
  weekStart: string              // YYYY-MM-DD del lunes
  missions: { id: string, tier: 'medium'|'hard'|'epic', completed: boolean, progress: number }[]
}

// Achievement: registro de cuáles desbloqueé
Achievement {
  id: string                     // ID del logro del catálogo
  unlockedAt: Date
  category: string
  tier: 'bronze'|'silver'|'gold'|'platinum'|'monarch'
}

// MasteryLog: nivel de maestría por ejercicio
Mastery {
  exerciseId: string
  level: number                  // 0-100
  totalReps: number
  totalKg: number
  unlocks: string[]              // bonuses pasivos desbloqueados
}

// BossLog: 1 fila por mes (último día)
BossLog {
  monthYear: string              // "2026-04"
  defeated: boolean
  weight: number
  pushupsIn60s: number
  plankSeconds: number
  walkKmTime: number
  photoFrontUri?: string         // base64 o blob ref
  photoSideUri?: string
  vsPreviousMonth: {
    weightDelta: number          // negativo = bajaste de peso
    pushupsDelta: number
    plankSecondsDelta: number
    walkKmTimeDelta: number      // negativo = caminás más rápido
  }
  xpEarned: number
}

// SystemMessageLog: para no repetir frases consecutivas
SystemMessageLog {
  category: string
  lastShownIds: string[]         // últimas 5 IDs mostradas (FIFO)
}

// Settings
Settings {
  soundsEnabled: boolean
  vibrationEnabled: boolean
  doNotDisturbDuringGym: boolean
  googleFitConnected: boolean
  dungeonPassesAvailable: number // se regenera 1 al mes
  sickDaysUsedThisMonth: number
  themeMode: 'cyan'|'monarch'    // monarch desbloqueado al final
}
```

---

## 5. Mecánicas RPG (fórmulas exactas)

### 5.1 XP y Niveles

```typescript
xpToNext(level: number): number = round(40 × level^1.3)
```

| Nivel | XP necesaria | Acumulada | Tiempo aprox.* |
|-------|-------------|-----------|----------------|
| 1→2 | 40 | 40 | día 1 |
| 5→6 | 322 | ~700 | ~3 días |
| 10→11 | 798 | ~3,400 | ~1 semana |
| 20→21 | 1,976 | ~16,500 | ~1 mes |
| 30→31 | 3,279 | ~32,000 | ~2 meses |
| 50→51 | 6,952 | ~165,000 | ~11 meses |
| 65→66 (MONARCA) | 9,400 | ~275,000 | ~1.5 años |

*A ~500 XP/día con consistencia.

### 5.2 Fuentes de XP

| Fuente | XP |
|--------|-----|
| Misión diaria simple (agua, cama) | 10 |
| Misión diaria mediana (estirar, pasos, comidas) | 25-40 |
| Misión diaria fuerte (calorías, dormir) | 50 |
| Calentamiento + cooldown día gym | 30 c/u |
| Foto del entrenamiento | 20 |
| Cada serie completada | 10-15 |
| Sesión de gym completa | +150 bonus |
| PR | +200 |
| Misión semanal mediana (🟢) | 500 |
| Misión semanal difícil (🟡) | 750 |
| Misión semanal épica (🔴) | 1000 |
| Boss mensual base | 3000 |
| Boss bonus por kg perdido vs mes anterior | +100/kg |

### 5.3 Stats

Crecen automáticamente al hacer cosas reales (no se asignan puntos).

| Stat | Fórmula |
|------|---------|
| 💪 **FUERZA** | +0.1 por kg que mejorás un PR de ejercicio compuesto |
| ❤️ **VITALIDAD** | (kg perdidos × 10) + (min cardio × 0.05) + (días buen sueño × 0.3) |
| ⚡ **AGILIDAD** | (min movilidad × 0.1) + (sesión HIIT × 1.0) |
| 🧠 **DISCIPLINA** | (días consistentes × 0.5) + (racha actual × 0.2) |

Bonus pasivos otorgan +1/+2/+3 puntos extra (de logros plata/oro/platino y maestrías).

### 5.4 Rangos de Cazador

| Rango | Nivel | Color | Tiempo aprox |
|-------|-------|-------|--------------|
| **E** | 1-5 | Gris | Primeros días |
| **D** | 6-12 | Verde | 1-2 semanas |
| **C** | 13-20 | Azul | ~1 mes |
| **B** | 21-30 | Violeta | ~2 meses |
| **A** | 31-45 | Naranja | ~5-6 meses |
| **S** | 46-65 | Rojo | ~7-12 meses |
| **MONARCA DE SOMBRAS** | 66+ | Negro/violeta + animación especial | ~1.5 años |

Cada cambio de rango dispara **cinemática Tier 4** + animación especial de la Sombra.

### 5.5 Rachas

- Una racha se mantiene si cumplís las **4 misiones core del día**: hacer la cama, desayuno, 3 comidas, cumplir calorías.
- Bonus: **+5% XP por cada día de racha**, máximo **+100% (20 días)**.
- Después de 20 días el bonus tope, pero la racha sigue contando para logros.
- Logros de racha: 3, 7, 14, 30, 60, 100, 200, 365 días.

### 5.6 Penalizaciones

| Falta | Castigo |
|-------|---------|
| Día de gym sin ir (sin Dungeon Pass, sick day o día libre planificado activo) | −200 XP + racha rota |
| Ninguna misión diaria cumplida | −50 XP |
| 3+ días sin abrir la app | Bonus de racha pausado |
| Pasarte de calorías por +300 | −30 XP |

**Anti-frustración:**
- 🎫 **1 Dungeon Pass por mes**: perdona 1 día sin penalty (lo activás vos)
- 🤒 **Modo enfermo**: marcás "estoy enfermo" → no penalty (max 3 días/mes)
- 📅 **Día libre planificado**: marcado con anticipación → no penalty

### 5.7 Boss Mensual

Aparece automáticamente el **último día del mes** (28/29/30/31 según corresponda). Si el usuario no abre la app ese día, el Boss queda disponible hasta las 23:59 del día 3 del mes siguiente (período de gracia de 3 días). Si pasa ese período sin derrotarlo, queda registrado como "Boss escapado" en el calendario y no da recompensa, pero no penaliza más allá de eso.

Para "derrotarlo":

1. **Pesarse** y registrar peso actual
2. **Foto frontal + lateral** del espejo (se guardan local)
3. **Mini-test físico** (3 retos):
   - Máximas flexiones en 60s
   - Aguante de plancha (segundos)
   - Caminata 1km cronometrada
4. **Comparación automática** vs mes anterior

**Recompensas:**
- 3000 XP base
- +100 XP por kg perdido vs mes pasado
- +50 XP por cada test físico mejorado
- Cinemática completa Tier 4
- Logro "Boss Slayer #N"

---

## 6. Plan de entrenamiento STARPLUS

Cargas iniciales conservadoras, progresión lineal +2.5kg/semana en compounds si serie completa limpia.

### 6.1 Día 1 · LUNES — "Forjar Acero" (Tren Superior)

> Stat principal: 💪 FUERZA

**Calentamiento (10 min)**: 5 min cinta inclinada caminando + movilidad hombros + bandas escapulares.

| # | Ejercicio | Series × Reps | Peso inicial |
|---|-----------|---------------|--------------|
| 1 | Press banca plano con barra | 4 × 8-10 | Solo barra (20kg) |
| 2 | Remo con barra inclinado | 4 × 8-10 | 30 kg |
| 3 | Press militar mancuernas (sentado) | 3 × 10 | 8 kg c/u |
| 4 | Jalón al pecho en polea | 3 × 12 | 30 kg |
| 5 | Curl bíceps mancuernas | 3 × 12 | 8 kg c/u |
| 6 | Extensión tríceps polea (cuerda) | 3 × 12 | 15 kg |
| 7 | Plancha frontal | 3 × 30s | — |

**Cooldown (5-10 min)**: Estiramientos pecho, hombros, espalda alta.

### 6.2 Día 2 · MIÉRCOLES — "Pilares de Titán" (Tren Inferior + Glúteo + Core)

> Stat principal: ❤️ VITALIDAD + 💪 FUERZA

**Calentamiento (10 min)**: 5 min bici + movilidad cadera + sentadillas peso corporal.

| # | Ejercicio | Series × Reps | Peso inicial |
|---|-----------|---------------|--------------|
| 1 | Sentadilla con barra | 4 × 8-10 | Solo barra (20kg) |
| 2 | Peso muerto rumano con barra | 4 × 8-10 | 40 kg |
| 3 | Prensa de pierna 45° | 3 × 12 | 60 kg |
| 4 | Curl femoral en máquina | 3 × 12 | 20 kg |
| 5 | Hip thrust en banco | 3 × 12 | 30 kg |
| 6 | Elevación de talones | 4 × 15 | 30 kg |
| 7 | Crunch en banco declinado | 3 × 15 | Peso corporal |

**Cooldown**: Estiramientos isquios, cuádriceps, cadera, lumbar.

### 6.3 Día 3 · VIERNES — "Caza al Reloj" (Full body + cardio)

> Stat principal: ⚡ AGILIDAD + ❤️ VITALIDAD

**Calentamiento (10 min)**: 5 min remo + movilidad articular general.

| # | Ejercicio | Series × Reps | Peso inicial |
|---|-----------|---------------|--------------|
| 1 | Press inclinado mancuernas | 3 × 10 | 8-10 kg c/u |
| 2 | Remo unilateral mancuerna | 3 × 10 c/lado | 12 kg |
| 3 | Sentadilla goblet | 3 × 12 | 12 kg |
| 4 | Elevaciones laterales | 3 × 12 | 5 kg c/u |
| 5 | Face pulls polea | 3 × 15 | 15 kg |
| 6 | Curl martillo + extensión tríceps (superset) | 2 × 12 | 8/8 kg |

**Cardio (15-20 min)**: Cinta inclinada al 15% a 5 km/h, o bici a FC 130-140.

**Cooldown**: Estiramientos generales.

### 6.4 Sistema de progresión

- Cada serie completada → 10-15 XP según peso/reps
- PR (récord personal) → +200 XP + 💪 FUERZA aumenta
- Sesión finalizada → +150 XP bonus
- Subir +2.5 kg semanal en compounds si todas las series fueron limpias
- Cuando ya no se pueda subir cada semana (mes 3-4), progresión por reps

### 6.5 Cambio de ejercicio

Cada ejercicio tiene una lista de **3-5 alternativas** que cumplen función similar. UI: botón 🔄 al lado del ejercicio → modal con opciones → selección persistente para tu plan personal. Reversible.

### 6.6 Modo Casa (Home Mode)

Cada uno de los 3 días de gym tiene una **versión casera paralela** usando peso corporal + mancuernas (el usuario tiene en casa). Pensado para días en los que no puede ir a STARPLUS.

**UX:**
- Al iniciar una sesión de gym, primero aparece un toggle: **🏋️ Modo gym** (default) / **🏠 Modo casa**
- La elección persiste **solo para esa sesión**. La próxima vez vuelve a default gym.
- Una vez dentro de la sesión, los ejercicios mostrados ya son los del modo elegido. El botón 🔄 (swap por ejercicio) sigue funcionando dentro del modo activo.

**Reglas de XP/stats:**
- XP por serie/sesión = idéntico al gym (no se penaliza).
- El stat principal sube igual (push es push, pull es pull, sin importar el equipo).
- PRs: se trackean **por ejercicio**, así un PR de pushup-decline es independiente de uno de press banca con barra. Cada ejercicio tiene su propia historia.
- La sesión cuenta como "día de gym cumplido" — no rompe racha ni dispara penalty.

**Mapeo gym → home (cada día):**

#### Día 1 · "Forjar Acero" (Tren Superior)

| Gym | Home |
|-----|------|
| Press banca con barra | Pushups (decline si necesita más intensidad) |
| Remo con barra | Remo unilateral con mancuerna |
| Press militar mancuernas | Press militar mancuernas (igual) |
| Jalón al pecho polea | Remo inclinado con mancuernas (mismo patrón pull horizontal) |
| Curl bíceps mancuernas | Curl bíceps mancuernas (igual) |
| Extensión tríceps polea | Extensión tríceps overhead con mancuerna |
| Plancha frontal | Plancha frontal (igual) |

#### Día 2 · "Pilares de Titán" (Tren Inferior)

| Gym | Home |
|-----|------|
| Sentadilla con barra | Sentadilla goblet con mancuerna |
| Peso muerto rumano con barra | Peso muerto rumano con mancuernas |
| Prensa de pierna 45° | Búlgaras con mancuerna (split squat unilateral) |
| Curl femoral en máquina | Glute bridge con marcha (single-leg) |
| Hip thrust en banco | Glute bridge con mancuerna sobre cadera |
| Elevación de talones (máquina) | Elevación de talones de pie en escalón |
| Crunch en banco declinado | Crunch en suelo |

#### Día 3 · "Caza al Reloj" (Full body + cardio)

| Gym | Home |
|-----|------|
| Press inclinado mancuernas | Pushups con pies elevados (decline) |
| Remo unilateral mancuerna | Remo unilateral mancuerna (igual) |
| Sentadilla goblet | Sentadilla goblet (igual) |
| Elevaciones laterales | Elevaciones laterales (igual) |
| Face pulls polea | Reverse fly inclinado con mancuernas |
| Curl martillo + extensión tríceps superset | Igual (con mancuernas) |
| Cardio: cinta inclinada 18 min | Jumping jacks + burpees circuito 18 min |

**Nuevos ejercicios al catálogo (~5):**
- `pushups-decline` (pies elevados sobre silla/sofá)
- `dumbbell-rdl` (peso muerto rumano con mancuernas)
- `glute-bridge-march` (puente con marcha unilateral)
- `reverse-fly-bent-over-dumbbell` (mariposa inversa con mancuernas)
- `home-cardio-circuit` (jumping jacks + burpees alternando)

Cada uno con su info card (?) + alternativas, igual que los demás.

### 6.7 Info del ejercicio

Botón **(?)** al lado de cada nombre → modal "System Info" con:
- GIF del movimiento (preloaded, offline)
- Descripción corta
- Músculos trabajados
- 3-4 claves de técnica
- 2-3 errores comunes
- Link opcional a YouTube

---

## 7. Misiones diarias y semanales

### 7.1 Misiones diarias

#### 🌅 Mañana
| Misión | XP |
|--------|-----|
| 💧 Beber 1er vaso de agua | 10 |
| 🛏️ Hacer la cama | 10 |
| 🍳 Desayuno saludable | 25 |
| 🧘 Estiramiento / movilidad 10 min | 25 |

#### ☀️ Día
| Misión | XP |
|--------|-----|
| 🍽️ 3 comidas (des + alm + cena) | 30 |
| 🥪 Merienda saludable (opcional) | 10 |
| 👣 Cumplir pasos del día | 40 |
| 🔥 Cumplir 1950 ± 100 kcal | 50 |
| 💧 3L de agua total | 25 |

#### 🌙 Noche
| Misión | XP |
|--------|-----|
| 😴 Dormir 7h+ | 50 |

#### 🏋️ Días de gym (extra)
| Misión | XP |
|--------|-----|
| 🔥 Calentamiento | 30 |
| ❄️ Cooldown / estiramiento post | 30 |
| 📸 Foto del entrenamiento | 20 |
| 🏋️ Sesión completa | ~500-700 |

### 7.2 Pasos progresivos

| Semana | Objetivo |
|--------|----------|
| 1-2 | 5,000 |
| 3-4 | 6,000 |
| 5-6 | 7,000 |
| 7-8 | 8,000 |
| 9-12 | 9,000 |
| 13+ | 10,000 |

Conexión opcional a Google Fit / Apple Health para auto-tracking.

### 7.3 Misiones semanales

**Pool de 150 misiones** = 5 categorías × 30 misiones c/u (10 medianas, 10 difíciles, 10 épicas).

**Categorías:**
- 🏃 Cardio / Resistencia
- 💪 Fuerza
- 🧠 Disciplina
- ❤️ Vitalidad
- ⚡ Híbridos

**Asignación:** Cada lunes 00:00, la app sortea **3 misiones**: 1 mediana + 1 difícil + 1 épica. Distintas categorías probables. No se repite una misión hasta haber pasado por al menos 2/3 del pool.

**Recompensas:**
- 🟢 Mediana: 500 XP + 1 stat point
- 🟡 Difícil: 750 XP + 2 stat points + emblema
- 🔴 Épica: 1000 XP + 3 stat points + animación especial

**Ejemplos representativos:**
- 🟢 "El Caminante Errante" — 50,000 pasos en la semana
- 🟡 "Fugitivo del Sedentarismo" — 70,000 pasos en la semana
- 🔴 "Cazador de Sombras" — 100,000 pasos + 90 min cardio
- 🟢 "Forjar Hierro" — Completá los 3 entrenamientos
- 🟡 "Test del Acero" — 2 PRs en la semana
- 🔴 "Sangre, Sudor, Acero" — 4 PRs en la semana
- 🟢 "Mente Templada" — 6 días cumpliendo calorías
- 🟡 "Voto del Cazador" — 7 días seguidos cumpliendo TODAS las misiones core
- 🔴 "Inquebrantable" — 14 días seguidos sin perder racha

(Lista completa de las 150 se escribe en `src/data/weeklyMissions.ts` durante implementación.)

---

## 8. Catálogo de logros (180 total)

### 8.1 Tiers de rareza

| Tier | % del total | XP | Bonus |
|------|-------------|-----|-------|
| 🥉 Bronce | ~50% (90 logros) | +100 | — |
| 🥈 Plata | ~28% (50 logros) | +250 | +1 stat point |
| 🥇 Oro | ~14% (25 logros) | +500 | +2 stat points |
| 🏆 Platino | ~7% (12 logros) | +1000 | +3 stats + animación rara |
| 👑 Monarca | 1 (único) | +5000 | Desbloquea "Modo Monarca" |

### 8.2 Categorías (10)

1. **🔥 Consistencia** (~25) — rachas, asistencia
2. **💪 Fuerza** (~25) — PRs, peso total, hitos en compounds
3. **❤️ Vitalidad** (~20) — pérdida de peso, sueño, cardio
4. **⚡ Agilidad** (~15) — flexibilidad, HIIT, movilidad
5. **🧠 Disciplina** (~25) — calorías, agua, misiones cumplidas
6. **🗺️ Exploración** (~15) — variedad de ejercicios, info cards
7. **📚 Coleccionables** (~20) — completar pools, rangos
8. **👹 Boss** (~12) — bosses mensuales
9. **🪞 Transformación** (~15) — fotos, IMC, peso objetivo
10. **🌟 Especiales / Secretos** (~10) — algunos ocultos hasta desbloquear

### 8.3 Logro final

**👑 "MONARCA DE LAS SOMBRAS"** — Se desbloquea cuando completás los 179 logros anteriores Y llegás a Nivel 66+. +5000 XP. Cinemática máxima. Cambia el tema visual de la app a "Modo Monarca" permanentemente.

(Lista completa de los 180 logros se escribe en `src/data/achievements.ts` durante implementación. Cada logro tiene: id, name, description, category, tier, hidden, condition, xpReward.)

---

## 9. Mapa de pantallas (8)

| # | Pantalla | Función |
|---|----------|---------|
| 1 | **HOME** | Misiones del día, racha, próxima sesión, accesos rápidos |
| 2 | **SESIÓN DE GYM** | Modo activo: tracker series + descanso + (?) info + 🔄 swap |
| 3 | **PERFIL DE CAZADOR (STATS)** | Rango, nivel, 4 stats, **Sombra del Cazador**, PRs, peso |
| 4 | **LOGROS** | Grilla 180 logros, filtros por tier, % progreso |
| 5 | **CALENDARIO** | Vista mensual con código de color, racha actual, histórico |
| 6 | **BOSS MENSUAL** | Aparece último día del mes: tests + fotos + comparación |
| 7 | **CHARTS / ESTADÍSTICAS** | Gráficos de evolución (peso, PRs, stats, XP, calorías) |
| 8 | **CONFIGURACIÓN** | Perfil, sonidos, backup, Google Fit, Dungeon Pass, reset |

### Navegación

Tab bar inferior siempre visible: `⌂ HOME · ⚔ GYM · 📊 STATS · 🏆 LOGROS · ⚙ MÁS`. El "MÁS" despliega Calendario · Boss · Charts · Configuración · Backup.

---

## 10. Sistema de notificaciones (4 tiers)

| Tier | Trigger | Estilo |
|------|---------|--------|
| **1 · Micro** (números flotantes) | Cada gota de XP (vaso agua, paso, serie) | Sin sonido, sutil |
| **2 · Toast** (lateral arriba derecha) | Misiones diarias, series, +1 stat point | Sonido suave |
| **3 · Logro** (card central estilo PS/Xbox) | Logros desbloqueados, PRs, misiones semanales | Sonido épico (ding cristalino) |
| **4 · Cinemática** (pantalla completa) | Level up, rank up, Boss, Monarca | Sonido fuerte + tema épico |

**Detalles:**
- 8 sonidos preloaded offline
- Vibración haptic en celular: sutil → fuerte según tier
- Cola de notificaciones (no se pisan)
- Modo "no molestar durante el gym": solo Tier 4 mientras entrenás

---

## 11. Estilo visual

**Style A · System Fiel con Rajdhani.**

- **Paleta**: negro (#000) base, cian (#6df / #2af) primario, dorado para PR/oro, violeta para Monarca/épicas, rojo para penalizaciones
- **Tipografía**:
  - Primaria: **Rajdhani** (Google Fonts) — semi-condensada, tecno, parecida al "NOTIFICATION" del anime
  - Para frases poéticas: **Cormorant Garamond italic** (los nombres de quest tipo "Courage of the Weak")
- **Elementos característicos**:
  - Fondo negro con grilla cian sutil (líneas a 16px)
  - Cajas de "System notification" con bordes cian glowing
  - Esquinas decorativas en cada panel (corners 6px arriba-izquierda y abajo-derecha)
  - Box-shadow inset glow + outer glow cian
  - Texto blanco con text-shadow cian para títulos importantes
  - Letter-spacing alto (2-4px) en labels uppercase

---

## 12. Animaciones y "game feel"

### 12.1 Sombra del Cazador (avatar evolutivo)

Silueta en pantalla de Stats que evoluciona con el rango. Cada rango tiene **animación característica única**, progresivamente más elaborada.

| Rango | Animación |
|-------|-----------|
| **E** | Encorvada, respiración mínima, glow gris pulsante |
| **D** | Erguida, glow verde respirando, brazos definidos |
| **C** | Atlética, partículas azules flotando |
| **B** | Aura violeta, chispas eléctricas ocasionales |
| **A** | Postura combate, llamas naranjas en contornos, brasas |
| **S** | Aura roja vibrante, rayos rojos ocasionales, espada de sombra |
| **MONARCA** | Corona flotante, capa de sombras, 3-4 sombras espectrales rondando, aura violeta-negra con relámpagos cian, partículas constantes |

Cada rank up: **transición cinemática de 4 segundos** mostrando la evolución antes/después.

### 12.2 Cinemáticas Tier 4

- **Level Up** (~2.5s): overlay → texto "[⚠ ALERT]" → texto enorme "¡SUBISTE DE NIVEL!" → "NIVEL X → NIVEL X+1" → quest-italic con frase poética del nivel + sonido campanada de cristal
- **Rank Up** (~5-6s): pantalla negra → animación de Sombra evolucionando → texto "[¡HAS ASCENDIDO! AHORA ERES CAZADOR RANGO X]" + sonido épico
- **Boss Slain** (~10s): silueta del Boss en violeta → flash blanco → boss se rompe en partículas → "[VICTORIA]" dorado → resumen + slide comparativo
- **Monarca Unlock** (~15s, final del juego): pantalla negra 1s → silueta con aura violeta gigante → "[EL VERDADERO MONARCA HA EMERGIDO]" → cambio permanente al "Modo Monarca"

### 12.3 Microanimaciones

| Acción | Animación |
|--------|-----------|
| Tap misión | Pulse + ✓ con bounce + número XP flota arriba |
| Barra XP llena | Easing suave + partículas en el extremo |
| Stat sube | Bounce + glow color del stat 0.5s |
| PR nuevo | Resplandor dorado 2s + texto "PR!" |
| Meta de pasos | Confetti azul-cian 2s |
| Termina sesión | Pantalla "MISSION COMPLETE" con stats |
| Cargar app | Splash con logo cian pulsando + "[SISTEMA · INICIANDO]" |
| Cambio pantalla | Slide horizontal + leve fade (250ms) |
| Mensaje del Sistema | Texto se "tipea" carácter por carácter |

### 12.4 Mensajes del Sistema (~150 frases)

Biblioteca por categoría:

- `morning` — 20 frases (al abrir la app por primera vez del día)
- `mission_complete_streak` — 15
- `pr_achieved` — 15
- `streak_broken` — 10 (motivacionales, no castigadoras)
- `boss_approaching` — 10 (3 días antes del boss)
- `level_up` — 25 (1 única por nivel hasta L25, después al azar)
- `weekly_mission_complete` — 15
- `random_during_workout` — 20
- `weight_milestone` — 10
- `achievement_unlock` — 10

Estilo: cortas, italic, con sintaxis tipo:
> *"[Tu disciplina forja el acero del mañana.]"*

No se repite la misma frase dos veces seguidas en la misma categoría (controlado vía `SystemMessageLog`).

### 12.5 Maestría de Habilidades

5 ejercicios compound principales tienen **mastery 0-100** independiente del nivel general:
- Sentadilla, Banca, Peso muerto, Remo barra, Press militar

Cada serie/PR sube algo de mastery. En **Mastery 10/25/50/100** se desbloquean bonuses pasivos (visibles en Stats):

- M10 Sentadilla: +5% XP en sesiones que incluyan sentadilla
- M25 Banca: +50 XP bonus por cada PR de banca
- M50 Peso muerto: estadística secreta "TONELADAS LEVANTADAS" desbloqueada
- M100 cualquiera: emblema "Maestro de [X]" + logro Platino

### 12.6 Modo Monarca (tema desbloqueable)

Al completar Monarca + 180 logros:
- Fondo violeta-negro en vez de negro puro
- Glow primario violeta en vez de cian
- Partículas flotantes constantes en background
- Logo de la app cambia a corona
- Tipografía con sombras violetas extras
- Sombra del Cazador siempre visible en Home

---

## 13. Out of scope (explícito)

Cosas que NO van en MVP. Pueden agregarse en futuras versiones si el usuario lo pide.

- ❌ Login / cuentas / autenticación (uso single-user)
- ❌ Sync en la nube (privacidad, simplicidad)
- ❌ Compartir progreso con amigos / social
- ❌ Plan de comida (el usuario lo gestiona aparte)
- ❌ Tests automatizados (alcance personal, costo > beneficio)
- ❌ Soporte multi-usuario / multi-perfil
- ❌ Internacionalización (todo en español)
- ❌ Modo light (es un sistema oscuro por diseño)
- ❌ Notificaciones push (solo in-app)
- ❌ Apple Watch / wearables (más allá de Google Fit/Health)
- ❌ Integración con cámara de profundidad para measurements 3D

---

## 14. Fases de implementación (alto nivel)

El plan de implementación detallado se generará en el siguiente paso (writing-plans skill). A modo orientativo:

1. **Fase 1 · Foundation** — Setup Vite + React + TS + Tailwind + Dexie + PWA. Estructura de carpetas, theme tokens, Rajdhani font.
2. **Fase 2 · Data layer** — Schema IndexedDB + repository + Zustand stores. Catálogos de datos (ejercicios, achievements, weeklyMissions, systemMessages).
3. **Fase 3 · Game logic core** — Funciones puras de game/* (xp, stats, rank, streak, penalties, achievements, mastery, boss, plan).
4. **Fase 4 · Sistema visual base** — Componentes system/* (XPBar, SystemNotification, FloatingXP), tipografía, theme.
5. **Fase 5 · Pantallas principales** — HomeScreen, StatsScreen, WorkoutScreen.
6. **Fase 6 · Misiones y workout** — Lógica completa de misiones diarias, sesiones de gym (start, sets, rest timer, PR detection).
7. **Fase 7 · Logros y misiones semanales** — AchievementsScreen, sistema de tracking, asignación semanal.
8. **Fase 8 · Boss + Charts + Calendar** — Las 3 pantallas restantes.
9. **Fase 9 · Animaciones premium** — Sombra del Cazador (todas las animaciones), cinemáticas Tier 4, mensajes del Sistema, maestrías.
10. **Fase 10 · Settings + backup + PWA** — Settings, export/import JSON, manifest, install prompts, sonidos.
11. **Fase 11 · Pulido + deploy** — Testing manual, ajuste de balance de XP/dificultad, deploy a Vercel.

---

## 15. Riesgos y consideraciones

- **Balance del juego**: las fórmulas de XP y stats fueron pensadas en el papel — pueden necesitar ajuste real al usar. La app debe permitir tweakear constantes fácilmente sin tocar código (idealmente en `game/*.ts` con valores en un solo lugar).
- **Fotos del Boss**: pueden ocupar espacio en IndexedDB. Se almacenan como Blob/base64. Precaución de no acumular indefinidamente — opción de borrar fotos viejas en Settings.
- **Google Fit**: opcional, pero requiere setup OAuth si se quiere auto-pasos. Posible agregar en fase posterior. Por defecto, entrada manual.
- **Migrations de schema**: Dexie soporta versiones — en cambios futuros del schema se debe escribir una migration.
- **Performance**: con 180 logros + 150 misiones + 80 ejercicios + frases del sistema cargados en memoria, la app puede pesar unos MB. Code-splitting y lazy load de pantallas no críticas.
- **Pesar de balance**: si el usuario se aburre o se desmotiva por XP muy lenta, debe ser fácil ajustar el multiplicador global.

---

## 16. Criterios de éxito

La app es exitosa si:

1. **El usuario abre la app todos los días** durante 30+ días consecutivos como rutina inicial.
2. **Completa 3 entrenamientos por semana** durante el primer mes sin perder más de 1 sesión.
3. **Las animaciones se sienten satisfactorias** y dan ganas de cumplir misiones para verlas.
4. **Los datos persisten** sin pérdidas a través de cierres de app y reinstalaciones (con backup).
5. **A los 3 meses**, el usuario reporta sentirse motivado por el progreso visible (peso bajado, niveles subidos, logros desbloqueados, Sombra evolucionada).
6. **A 1 año**, el usuario alcanza Rango A o S y continúa usando la app sin haber abandonado.
7. **Eventualmente**, el usuario llega a Monarca (~1.5 años) y siente que la transformación física + la app fueron parte del mismo viaje.
