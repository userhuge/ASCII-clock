export interface ClockData {
  art: string;
  time: string;
  reason: string;
}

export enum GenerationStatus {
  IDLE,
  LOADING,
  SUCCESS,
  ERROR
}