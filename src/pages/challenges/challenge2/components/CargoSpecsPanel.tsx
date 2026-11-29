import { PackageSearch } from 'lucide-react';
import { DiagnosticPanel } from './DiagnosticPanel';
import { cargoMetrics } from './droneDiagnosticData';

export function CargoSpecsPanel() {
  return (
    <DiagnosticPanel
      title="Package details"
      description="Delivery package"
      icon={<PackageSearch className="h-5 w-5" />}
      metrics={cargoMetrics}
    />
  );
}
