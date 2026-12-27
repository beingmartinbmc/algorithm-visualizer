import VisualizerLayout from '@/components/VisualizerLayout';
import { useArrayDS } from './hooks/useArrayDS';
import ArrayCanvas from './components/ArrayCanvas';
import ArrayControls from './components/ArrayControls';

export default function ArrayPage() {
  const hook = useArrayDS();

  return (
    <VisualizerLayout chapter="foundations" title="Arrays">
      <div className="demo-canvas">
        <ArrayCanvas array={hook.displayArray} currentStep={hook.currentStep} />
      </div>
      <ArrayControls hook={hook} />
    </VisualizerLayout>
  );
}
