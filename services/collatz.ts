
import { CollatzStep, SequenceData } from '../types';

export const getLog10 = (n: bigint): number => {
  const absN = n < 0n ? -n : n;
  if (absN === 0n) return 0;
  const s = absN.toString();
  if (s.length < 15) {
    return Math.log10(Number(absN));
  }
  const firstFew = parseFloat(s.substring(0, 15));
  return (s.length - 1) + Math.log10(firstFew / 1e14);
};

export const calculateSequence = (input: string, limit: number = 2000): SequenceData => {
  try {
    let n = BigInt(input);
    // 0 is a special case in Collatz variants, usually leads to 0 loop
    if (n === 0n) {
       return {
         steps: [{ value: 0n, logValue: 0, step: 0, operation: 'Start', targetX: 0, targetY: 0 }],
         maxLog: 1,
         maxVal: 0n,
         input
       };
    }

    const steps: CollatzStep[] = [];
    let currentStep = 0;
    let maxVal = n < 0n ? -n : n; // Tracking magnitude peak
    let maxLog = getLog10(n);

    // Zigzag layout parameters
    const xSpacing = 120;
    const yFactor = 100;
    let currentX = 0;
    let currentY = 0;

    // Initial step
    steps.push({
      value: n,
      logValue: getLog10(n),
      step: currentStep,
      operation: 'Start',
      targetX: currentX,
      targetY: currentY
    });

    // For positive numbers, we aim for 1. 
    // For negative numbers, we aim for cycles (like -1, -5, or -17).
    // We rely on the step limit to break cycles.
    while (n !== 1n && currentStep < limit) {
      const prev = n;
      let op = '';
      let dy = 0;
      
      // Even check works for both positive and negative in JS BigInt
      if (n % 2n === 0n) {
        n = n / 2n;
        op = `${prev} / 2 = ${n}`;
        dy = yFactor; 
      } else {
        n = 3n * n + 1n;
        op = `(3 * ${prev}) + 1 = ${n}`;
        dy = -yFactor * 2; 
      }
      
      currentX += xSpacing;
      currentY += dy;

      const logVal = getLog10(n);
      currentStep++;
      
      const absN = n < 0n ? -n : n;
      if (absN > maxVal) maxVal = absN;
      if (logVal > maxLog) maxLog = logVal;

      steps.push({
        value: n,
        prevValue: prev,
        logValue: logVal,
        step: currentStep,
        operation: op,
        targetX: currentX,
        targetY: currentY
      });

      // Detect negative cycles: -1 -> -2 -> -1
      if (prev === -1n && n === -2n && currentStep > 5) {
          // If we hit the -1 cycle, we can stop or let it reach limit. 
          // Usually better to let user see the cycle once then stop.
          if (steps.filter(s => s.value === -1n).length > 2) break;
      }
    }

    return {
      steps,
      maxLog: maxLog || 1,
      maxVal,
      input
    };
  } catch (err) {
    console.error("Collatz Calculation Error:", err);
    throw err;
  }
};
