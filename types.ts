export interface FileData {
  id: string;
  name: string;
  content: string;
  language: string;
}

export interface RefactorConfig {
  sourceLanguage: string;
  targetFramework: string;
  refactorGoal: string;
  namingConvention: string;
  architecture: string;
  addComments: boolean;
}

export interface RefactorResult {
  refactoredCode: {
    fileName: string;
    content: string;
  }[];
  technicalReport: string;
  migrationSteps: string[];
}

export enum AppState {
  INPUT = 'INPUT',
  ANALYZING = 'ANALYZING',
  CONFIG = 'CONFIG',
  PROCESSING = 'PROCESSING',
  RESULT = 'RESULT',
}

export interface VoiceConfig {
  voiceName: string;
  speed: number;
}