export interface DiagnosticMetric {
  label: string;
  value: string;
  status?: 'normal' | 'inspect';
}

export const propulsionMetrics: DiagnosticMetric[] = [
  { label: 'Motor status', value: 'Normal', status: 'normal' },
  { label: 'Propellers', value: 'Clear', status: 'normal' },
];

export const batteryMetrics: DiagnosticMetric[] = [
  { label: 'Charge level', value: '98%', status: 'normal' },
  { label: 'Battery status', value: 'Normal', status: 'normal' },
];

export const sensorMetrics: DiagnosticMetric[] = [
  { label: 'Signal', value: 'Strong', status: 'normal' },
  { label: 'Location', value: 'Found', status: 'normal' },
];

export const cargoMetrics: DiagnosticMetric[] = [
  { label: 'Weight on label', value: '1.8 kg' },
  { label: 'Drone weight limit', value: '2 kg' },
];

export const progressiveHints = [
  'Check the package details and look closely at the delivery parcel.',
  'The parcel is soaked from the rain. Could it weigh more than the weight on its label?',
  'Wet cardboard makes the package heavier than the drone’s weight limit.',
] as const;
