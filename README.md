# HabitFlow
HabitFlow es una aplicación web interactiva y modular construida con React y Tailwind/Custom CSS. Diseñada bajo una estética moderna con soporte de panel tipo planilla de cálculo, permite a los usuarios registrar hábitos diarios, estructurar rutinas matutinas/nocturnas, visualizar métricas avanzadas.

# HabitFlow — App de Seguimiento de Hábitos y Rutinas

**HabitFlow** es una aplicación web interactiva y modular construida con React y Tailwind/Custom CSS. Diseñada bajo una estética moderna con soporte de panel tipo planilla de cálculo, permite a los usuarios registrar hábitos diarios, estructurar rutinas matutinas/nocturnas, visualizar métricas avanzadas y mantenerse motivados mediante un sistema integrado de gamificación (XP, niveles y logros).

---

## Características Principales

* **Gestión Flexible de Hábitos:**
* Múltiples tipos de hábitos: simples (*checkbox*), por cantidad (ej. vasos de agua), tiempo (ej. minutos de lectura) o distancia (ej. kilómetros caminados).
* Configuración de frecuencias personalizadas, prioridad, categorías e íconos/emojis personalizables.
* Acciones rápidas para pausar, archivar, duplicar o editar hábitos en cualquier momento.


* **Visualización de Progreso & Dashboard:**
* **Vista Dashboard (Estilo Planilla):** Anillos de progreso diario/mensual, tendencias de cumplimiento de los últimos 14 días y matriz de hábitos integrada.
* **Vista Semanal y Calendario:** Grilla interactiva semanal y mapa de calor (*heatmap*) estilo contribuciones de GitHub.
* **Estadísticas y Gráficos:** Visualización con *Recharts* para análisis de hábitos más sólidos, cumplimiento por categorías y tendencias en el tiempo.


* **Rutinas y Gamificación:**
* **Rutinas personalizadas:** Agrupación de hábitos para ejecutarlos en bloques (ej. *Rutina de Mañana*).
* **Sistema de XP y Niveles:** Gana puntos de experiencia al completar objetivos diarios o rachas consecutivas.
* **Logros (*Achievements*):** Desbloqueo de insignias al alcanzar hitos (rachas de 7/30 días, semana perfecta, etc.).


* **Sugerencias e Insights:**
* Biblioteca de hábitos sugeridos por categorías (Salud, Fitness, Estudio, Finanzas, etc.).
* Módulo de *Insights* con análisis automático de tus patrones (días más productivos, horarios preferidos).


* **Persistencia y Exportación:**
* Almacenamiento local mediante `window.storage` / `localStorage`.
* Exportación completa de datos en formato `.json` y opción de restablecimiento.



---

## Tecnologías Utilizadas

* **Core:** React 18+ (Hooks: `useState`, `useEffect`, `useMemo`, `useRef`, `Fragment`)
* **Iconos:** Lucide React
* **Gráficos:** Recharts (`AreaChart`, `LineChart`, `PieChart`, `BarChart`)
* **Estilos:** CSS Vanilla con variables dinámicas, tipografía retro-moderna (*Archivo Black*, *IBM Plex Mono*, *Inter*) y soporte para acentos de color personalizados.

---

## Estructura del Código

El archivo principal reúne la lógica, componentes y estilos en un solo documento:

| Sección / Componente | Descripción |
| --- | --- |
| `constants & date helpers` | Definición de categorías, sugerencias, logros y funciones auxiliares para el cálculo de rachas (*streaks*) y fechas. |
| `HabitCard` & `HabitModal` | Componentes de UI para la visualización e interacción de hábitos individuales y el asistente paso a paso (*wizard*) de creación. |
| `Dashboard` | Vista principal con la matriz de hábitos, contadores MTD (*Month-to-Date*) y anillos de progreso. |
| `WeeklyGrid` & `CalendarView` | Vistas alternativas para planificación semanal e historial mensual. |
| `StatsView` & `InsightsView` | Análisis visual de rendimiento y detección automática de patrones. |
| `Onboarding` | Flujo inicial para nuevos usuarios (nombre, acento de color y hábitos iniciales). |
| `CSS` | Bloque final con la hoja de estilos global, temas oscuros y respuesta adaptable (*responsive*). |

---

## Guía de Instalación y Uso

### Prerrequisitos

Asegúrate de tener instalado **Node.js** (v16+) y un empaquetador de proyectos como **Vite** o **Create React App**.

### Instalación

1. Clona el repositorio e instala las dependencias necesarias:

```bash
npm install react react-dom lucide-react recharts

```

2. Integra el componente en tu aplicación:

```jsx
import HabitFlowApp from "./HabitFlowApp";

function App() {
  return <HabitFlowApp />;
}

export default App;

```

3. Ejecuta el servidor de desarrollo:

```bash
npm run dev

```

---

## Atajos de Teclado

* N — Abrir el modal para crear un nuevo hábito.
* Espacio — Marcar como completado el primer hábito pendiente del día.
