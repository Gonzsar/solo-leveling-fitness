import type { SystemMessage } from '../types/systemMessage';

// ~70 frases del Sistema. Se pueden ampliar a 150 en el futuro.

export const SYSTEM_MESSAGES: SystemMessage[] = [
  // ============ MORNING (10) ============
  { id: 'morn-1', category: 'morning', text: 'Buenos días, Cazador. Tu cuerpo despierta. Tres misiones esperan tu ejecución.' },
  { id: 'morn-2', category: 'morning', text: 'El sol se alza. ¿Lo harás vos también?' },
  { id: 'morn-3', category: 'morning', text: 'Otro día. Otra oportunidad de forjar el acero.' },
  { id: 'morn-4', category: 'morning', text: 'El Sistema te observa. Empezá.' },
  { id: 'morn-5', category: 'morning', text: 'Cada amanecer es una grieta entre lo que fuiste y lo que serás.' },
  { id: 'morn-6', category: 'morning', text: 'No esperes inspiración. Avanza.' },
  { id: 'morn-7', category: 'morning', text: 'Tu Sombra está despierta. Que tu cuerpo la siga.' },
  { id: 'morn-8', category: 'morning', text: 'Un día más. Un Cazador más fuerte.' },
  { id: 'morn-9', category: 'morning', text: 'El acero no se forja durmiendo. Levantate.' },
  { id: 'morn-10', category: 'morning', text: 'Hoy, las misiones del Reino te aguardan.' },

  // ============ MISSION_COMPLETE_STREAK (8) ============
  { id: 'mcs-1', category: 'mission_complete_streak', text: 'Tu disciplina forja el acero del mañana.' },
  { id: 'mcs-2', category: 'mission_complete_streak', text: 'La constancia es el arma del Cazador.' },
  { id: 'mcs-3', category: 'mission_complete_streak', text: 'Cada día cumplido te acerca al Monarca.' },
  { id: 'mcs-4', category: 'mission_complete_streak', text: 'El Sistema registra tu firmeza.' },
  { id: 'mcs-5', category: 'mission_complete_streak', text: 'No es talento. Es repetición.' },
  { id: 'mcs-6', category: 'mission_complete_streak', text: 'Tu rutina se vuelve tu poder.' },
  { id: 'mcs-7', category: 'mission_complete_streak', text: 'Cada misión cumplida es una sombra menos sobre vos.' },
  { id: 'mcs-8', category: 'mission_complete_streak', text: 'Continúa. El Reino reconoce tu esfuerzo.' },

  // ============ PR_ACHIEVED (8) ============
  { id: 'pr-1', category: 'pr_achieved', text: 'Has superado tu límite anterior. El acero responde a tu voluntad.' },
  { id: 'pr-2', category: 'pr_achieved', text: 'Récord nuevo. Tu fuerza crece.' },
  { id: 'pr-3', category: 'pr_achieved', text: 'El cuerpo se rinde antes que la voluntad.' },
  { id: 'pr-4', category: 'pr_achieved', text: 'Hierro doblado. Volvete uno con el peso.' },
  { id: 'pr-5', category: 'pr_achieved', text: 'Otro umbral atravesado. Sin retorno.' },
  { id: 'pr-6', category: 'pr_achieved', text: 'El Sistema marca tu nuevo techo. Y mañana lo romperás.' },
  { id: 'pr-7', category: 'pr_achieved', text: 'Lo que ayer era imposible, hoy es tu nuevo punto de partida.' },
  { id: 'pr-8', category: 'pr_achieved', text: 'PR registrado. La Sombra del Cazador se yergue.' },

  // ============ STREAK_BROKEN (6) ============
  { id: 'sb-1', category: 'streak_broken', text: 'La racha se ha roto, pero no tu camino. Levantate, Cazador.' },
  { id: 'sb-2', category: 'streak_broken', text: 'Una caída no es una derrota. La derrota es no volver.' },
  { id: 'sb-3', category: 'streak_broken', text: 'El Sistema espera tu retorno. Sin juicio.' },
  { id: 'sb-4', category: 'streak_broken', text: 'Las cicatrices de la racha pasada son la armadura de la nueva.' },
  { id: 'sb-5', category: 'streak_broken', text: 'Empezar de nuevo es la disciplina más alta.' },
  { id: 'sb-6', category: 'streak_broken', text: 'Una grieta. Sigamos.' },

  // ============ BOSS_APPROACHING (5) ============
  { id: 'ba-1', category: 'boss_approaching', text: 'Una sombra se acerca. El Boss aguarda en pocos días.' },
  { id: 'ba-2', category: 'boss_approaching', text: 'El Guardián del mes te observa. Prepará tu cuerpo.' },
  { id: 'ba-3', category: 'boss_approaching', text: 'El umbral del mes se cierra. ¿Estás listo?' },
  { id: 'ba-4', category: 'boss_approaching', text: 'Algo poderoso despierta. Mantené el ritmo.' },
  { id: 'ba-5', category: 'boss_approaching', text: 'Las cifras se acumulan. La verdad llega pronto.' },

  // ============ LEVEL_UP (10) ============
  { id: 'lvl-1', category: 'level_up', levelOnly: 1, text: 'Has dado tu primer paso en el camino.' },
  { id: 'lvl-2', category: 'level_up', levelOnly: 2, text: 'El Sistema te observa con interés.' },
  { id: 'lvl-3', category: 'level_up', levelOnly: 3, text: 'La grieta se abre. La luz entra.' },
  { id: 'lvl-5', category: 'level_up', levelOnly: 5, text: 'Cinco peldaños. El sendero ya no es nuevo.' },
  { id: 'lvl-10', category: 'level_up', levelOnly: 10, text: 'Doble dígito. La Sombra empieza a tomar forma.' },
  { id: 'lvl-20', category: 'level_up', levelOnly: 20, text: 'Veinte. El Sistema reconoce tu nombre.' },
  { id: 'lvl-30', category: 'level_up', levelOnly: 30, text: 'Treinta. La meseta se queda atrás.' },
  { id: 'lvl-generic-1', category: 'level_up', text: 'Tu poder crece. El sendero se vuelve menos solitario.' },
  { id: 'lvl-generic-2', category: 'level_up', text: 'Otro nivel. Otra puerta.' },
  { id: 'lvl-generic-3', category: 'level_up', text: 'El Cazador se hace más fuerte. El Reino lo nota.' },

  // ============ WEEKLY_MISSION_COMPLETE (6) ============
  { id: 'wmc-1', category: 'weekly_mission_complete', text: 'Quest semanal cumplida. El Reino te recompensa.' },
  { id: 'wmc-2', category: 'weekly_mission_complete', text: 'La semana cede ante tu disciplina.' },
  { id: 'wmc-3', category: 'weekly_mission_complete', text: 'Otro logro grabado en tu historial.' },
  { id: 'wmc-4', category: 'weekly_mission_complete', text: 'El Sistema registra tu hazaña.' },
  { id: 'wmc-5', category: 'weekly_mission_complete', text: 'Cumplido. Las sombras retroceden.' },
  { id: 'wmc-6', category: 'weekly_mission_complete', text: 'El Reino reconoce a quienes persisten.' },

  // ============ RANDOM_DURING_WORKOUT (10) ============
  { id: 'rdw-1', category: 'random_during_workout', text: 'Una serie más. Una sombra menos.' },
  { id: 'rdw-2', category: 'random_during_workout', text: 'El cuerpo se queja. No el alma.' },
  { id: 'rdw-3', category: 'random_during_workout', text: 'El que persiste, transforma.' },
  { id: 'rdw-4', category: 'random_during_workout', text: 'Acero. Sudor. Voluntad.' },
  { id: 'rdw-5', category: 'random_during_workout', text: 'No es la última repetición. Es la primera del próximo nivel.' },
  { id: 'rdw-6', category: 'random_during_workout', text: 'Respirá. El próximo set te espera.' },
  { id: 'rdw-7', category: 'random_during_workout', text: 'El dolor de hoy es la fuerza de mañana.' },
  { id: 'rdw-8', category: 'random_during_workout', text: 'El Cazador no descansa. Recupera.' },
  { id: 'rdw-9', category: 'random_during_workout', text: 'Cada repetición esculpe a tu Sombra.' },
  { id: 'rdw-10', category: 'random_during_workout', text: 'Volvé a empuñar el peso. Volvé a forjar.' },

  // ============ WEIGHT_MILESTONE (6) ============
  { id: 'wm-1', category: 'weight_milestone', text: 'Tu carga disminuye. Tu fuerza crece.' },
  { id: 'wm-2', category: 'weight_milestone', text: 'Otro kilo cedido al Reino.' },
  { id: 'wm-3', category: 'weight_milestone', text: 'La balanza retrocede. Vos avanzás.' },
  { id: 'wm-4', category: 'weight_milestone', text: 'Tu Sombra se hace más nítida.' },
  { id: 'wm-5', category: 'weight_milestone', text: 'Un peso menos. Un Cazador más libre.' },
  { id: 'wm-6', category: 'weight_milestone', text: 'El cuerpo se transforma. La voluntad ya lo había hecho.' },

  // ============ ACHIEVEMENT_UNLOCK (5) ============
  { id: 'au-1', category: 'achievement_unlock', text: 'Un nuevo logro grabado en tu historial.' },
  { id: 'au-2', category: 'achievement_unlock', text: 'El Sistema lo registra. Permanente.' },
  { id: 'au-3', category: 'achievement_unlock', text: 'Otra victoria silenciosa.' },
  { id: 'au-4', category: 'achievement_unlock', text: 'Tu colección crece. Como tu fuerza.' },
  { id: 'au-5', category: 'achievement_unlock', text: 'Logro desbloqueado. Continuá cazando.' },
];
