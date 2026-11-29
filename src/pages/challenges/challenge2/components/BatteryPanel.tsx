import { BatteryCharging } from 'lucide-react';
import { DiagnosticPanel } from './DiagnosticPanel';
import { batteryMetrics } from './droneDiagnosticData';

export function BatteryPanel() {
  return (
    <DiagnosticPanel
      title="Battery"
      description="Drone power"
      icon={<BatteryCharging className="h-5 w-5" />}
      metrics={batteryMetrics}
    />
  );
}
