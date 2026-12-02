export type SportType = 'swim' | 'cycle' | 'run' | 'rest' | 'strength' | 'brick';

export interface TrainingDetail {
  time?: string;
  distance?: string;
  intensity?: string;
  description: string;
  subDetails?: string[];
}

export interface DailyTraining {
  day: string;
  title: string;
  type: SportType;
  sessions: {
    period: '오전' | '오후' | '저녁' | '자유';
    activity: string;
    details?: string;
    fullDetails?: string[];
  }[];
}

export interface BodyMetrics {
  vo2Max: number;
  ftp: number;
  maxHr: number;
}

export interface MileageTarget {
  weekly: {
    swim: string;
    cycle: string;
    run: string;
  };
  monthly: {
    swim: string;
    cycle: string;
    run: string;
  };
}
