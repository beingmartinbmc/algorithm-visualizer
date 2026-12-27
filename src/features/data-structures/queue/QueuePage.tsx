import VisualizerLayout from '@/components/VisualizerLayout';
import { useQueue } from './hooks/useQueue';
import QueueCanvas from './components/QueueCanvas';
import QueueControls from './components/QueueControls';

export default function QueuePage() {
  const hook = useQueue();

  return (
    <VisualizerLayout chapter="foundations" title="Queues">
      <div className="demo-canvas">
        <QueueCanvas queue={hook.displayQueue} currentStep={hook.currentStep} />
      </div>
      <QueueControls hook={hook} />
    </VisualizerLayout>
  );
}
