export type StretchExercise = { name: string; durationSec: number; cue: string };
export type StretchRoutine = { id: string; name: string; exercises: StretchExercise[] };

export const STRETCH_ROUTINES: StretchRoutine[] = [
  {
    id: 'mobility-fullbody-1',
    name: 'Movilidad cuerpo completo · A',
    exercises: [
      { name: 'Círculos de hombros', durationSec: 60, cue: '15 hacia adelante, 15 hacia atrás' },
      { name: 'Cat-cow', durationSec: 60, cue: 'Apoyado en cuatro patas, alternar arqueo' },
      { name: 'Estocadas con torsión', durationSec: 90, cue: 'Lunge bajo + giro del torso al lado de la pierna adelantada' },
      { name: 'Sentadilla profunda mantenida', durationSec: 60, cue: 'Lo más abajo posible, talones en el suelo' },
      { name: 'Bird dog', durationSec: 90, cue: 'Brazo y pierna opuestos, contralateral' },
      { name: 'Abrir cadera con respiración', durationSec: 90, cue: 'Tumbado boca arriba, una rodilla al pecho' },
    ],
  },
  {
    id: 'mobility-fullbody-2',
    name: 'Movilidad cuerpo completo · B',
    exercises: [
      { name: 'Inchworm', durationSec: 60, cue: 'De pie, manos al piso, caminar hasta plancha y volver' },
      { name: 'Estiramiento de psoas', durationSec: 60, cue: '30s cada lado, posición de propuesta' },
      { name: 'Rotaciones de tobillo', durationSec: 60, cue: '15 cada dirección por pie' },
      { name: 'Plancha con rotación', durationSec: 60, cue: 'Plancha lateral alternando lados' },
      { name: 'Apertura torácica', durationSec: 60, cue: 'Sentado en talones, brazos arriba y manos al piso' },
      { name: 'Cobra suave', durationSec: 60, cue: 'Boca abajo, empujar pecho arriba' },
      { name: 'Pose del niño', durationSec: 60, cue: 'Estiramiento pasivo final' },
    ],
  },
  {
    id: 'mobility-fullbody-3',
    name: 'Movilidad cuerpo completo · C',
    exercises: [
      { name: 'Sentadilla con manos al piso', durationSec: 60, cue: 'Bajada lenta + balanceo' },
      { name: 'World\'s greatest stretch', durationSec: 90, cue: 'Lunge + rotación + pierna estirada — 1 min cada lado' },
      { name: 'Brazo cruzado al pecho', durationSec: 60, cue: '30s cada lado' },
      { name: 'Tríceps por encima', durationSec: 60, cue: '30s cada brazo' },
      { name: 'Mariposa sentado', durationSec: 60, cue: 'Plantas juntas, presionar rodillas suavemente' },
      { name: 'Glúteo cruzado', durationSec: 60, cue: 'Tobillo sobre rodilla opuesta' },
      { name: 'Respiración consciente', durationSec: 60, cue: '4 segundos inhalar, 6 segundos exhalar' },
    ],
  },
];

export function pickRoutineForDay(date: Date): StretchRoutine {
  const dayIdx = Math.floor(date.getTime() / (1000 * 60 * 60 * 24)) % STRETCH_ROUTINES.length;
  return STRETCH_ROUTINES[dayIdx];
}
