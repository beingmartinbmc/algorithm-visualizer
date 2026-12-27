import VisualizerLayout from '@/components/VisualizerLayout';
import TreeCanvas from './components/TreeCanvas';
import TraversalControls from './components/TraversalControls';
import { useTreeTraversal } from './hooks/useTreeTraversal';

export default function TreeTraversalPage() {
  const {
    traversalType,
    setTraversalType,
    nodeCount,
    root,
    stepIndex,
    totalSteps,
    visitedIds,
    processedIds,
    currentId,
    processOrder,
    isPlaying,
    isFinished,
    speed,
    setSpeed,
    soundEnabled,
    toggleSound,
    canGoNext,
    canGoPrev,
    generateNew,
    nextStep,
    prevStep,
    play,
    stopPlaying,
    reset,
  } = useTreeTraversal();

  return (
    <VisualizerLayout chapter="algorithms" title="Tree Traversal">
      <div className="demo-canvas">
        <TreeCanvas
          root={root}
          visitedIds={visitedIds}
          processedIds={processedIds}
          currentId={currentId}
          processOrder={processOrder}
        />
      </div>
      <TraversalControls
        traversalType={traversalType}
        setTraversalType={setTraversalType}
        nodeCount={nodeCount}
        stepIndex={stepIndex}
        totalSteps={totalSteps}
        processOrder={processOrder}
        isPlaying={isPlaying}
        isFinished={isFinished}
        speed={speed}
        setSpeed={setSpeed}
        soundEnabled={soundEnabled}
        onToggleSound={toggleSound}
        canGoNext={canGoNext}
        canGoPrev={canGoPrev}
        onGenerate={generateNew}
        onNextStep={nextStep}
        onPrevStep={prevStep}
        onPlay={play}
        onStop={stopPlaying}
        onReset={reset}
      />
    </VisualizerLayout>
  );
}
