import VisualizerLayout from '@/components/VisualizerLayout';
import { useStack } from './hooks/useStack';
import StackCanvas from './components/StackCanvas';
import StackControls from './components/StackControls';

export default function StackPage() {
  const hook = useStack();

  return (
    <VisualizerLayout chapter="foundations" title="Stacks">
      <div className="demo-canvas">
        <StackCanvas stack={hook.displayStack} currentStep={hook.currentStep} />
      </div>
      <StackControls hook={hook} />
    </VisualizerLayout>
  );
}
