import type { SystemMessageCategory } from './index';

export type SystemMessage = {
  id: string;
  category: SystemMessageCategory;
  text: string;     // wrapped in [brackets] in display
  levelOnly?: number; // for level_up category, specific level
};
