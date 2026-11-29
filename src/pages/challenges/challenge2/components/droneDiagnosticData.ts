export interface DiagnosticMetric {
  label: string;
  value: string;
  status?: 'normal' | 'inspect';
}

export const propulsionMetrics: DiagnosticMetric[] = [
  { label: 'Propellers', value: 'Operating normally', status: 'normal' },
  { label: 'Rotation', value: '4,820 RPM', status: 'normal' },
  { label: 'Synchronization', value: 'Optimal', status: 'normal' },
  { label: 'Motor temperature', value: '46 °C', status: 'normal' },
  { label: 'Vibrations', value: '0.02 G', status: 'normal' },
  { label: 'ESC controllers', value: 'Active · 4/4', status: 'normal' },
];

export const batteryMetrics: DiagnosticMetric[] = [
  { label: 'Charge level', value: '98%', status: 'normal' },
  { label: 'Voltage', value: 'Normal', status: 'normal' },
  { label: 'Battery status', value: 'Operational', status: 'normal' },
  { label: 'Temperature', value: 'Normal', status: 'normal' },
];

export const sensorMetrics: DiagnosticMetric[] = [
  { label: 'GPS', value: '12 satellites', status: 'normal' },
  { label: 'Signal', value: 'Stable', status: 'normal' },
  { label: 'Altimeter', value: 'Operational', status: 'normal' },
  { label: 'Gyroscope', value: 'Calibrated', status: 'normal' },
];

export const cargoMetrics: DiagnosticMetric[] = [
  { label: 'Package contents', value: 'Campus supplies' },
  { label: 'Weight on label', value: '1.8 kg' },
  { label: 'Drone weight limit', value: '2 kg' },
  { label: 'Parcel condition', value: 'Soaked · inspect', status: 'inspect' },
];

export const progressiveHints = [
  'Check the package details and look closely at the delivery parcel.',
  'The parcel is soaked from the rain. Could it weigh more than the weight on its label?',
  'Wet cardboard makes the package heavier than the drone’s weight limit.',
] as const;
