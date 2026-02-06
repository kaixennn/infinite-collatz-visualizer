
export interface CollatzStep {
  value: bigint;
  prevValue?: bigint;
  operation?: string;
  logValue: number;
  step: number;
  // Physics properties for tree visualization
  x?: number;
  y?: number;
  targetX?: number;
  targetY?: number;
  vx?: number;
  vy?: number;
}

export interface SequenceData {
  steps: CollatzStep[];
  maxLog: number;
  maxVal: bigint;
  input: string;
}

export interface ViewState {
  zoom: number;
  offsetX: number;
  offsetY: number;
}
