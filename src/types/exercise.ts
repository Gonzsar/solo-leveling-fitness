export type Exercise = {
  id: string;
  name: string;
  category: 'push' | 'pull' | 'legs' | 'core' | 'cardio' | 'mobility';
  primaryMuscles: string[];
  equipment: string[];
  description: string;
  formCues: string[];
  commonMistakes: string[];
  demoGifPath: string;       // /exercises/<id>.gif
  videoUrl?: string;
  alternativeIds: string[];  // 3-5 swap options
};
