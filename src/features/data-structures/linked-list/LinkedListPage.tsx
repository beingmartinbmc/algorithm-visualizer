import VisualizerLayout from '@/components/VisualizerLayout';
import { useLinkedList } from './hooks/useLinkedList';
import LinkedListCanvas from './components/LinkedListCanvas';
import LinkedListControls from './components/LinkedListControls';

export default function LinkedListPage() {
  const hook = useLinkedList();

  return (
    <VisualizerLayout chapter="foundations" title="Linked Lists">
      <div className="demo-canvas">
        <LinkedListCanvas nodes={hook.displayNodes} currentStep={hook.currentStep} variant={hook.variant} />
      </div>
      <LinkedListControls hook={hook} />
    </VisualizerLayout>
  );
}
