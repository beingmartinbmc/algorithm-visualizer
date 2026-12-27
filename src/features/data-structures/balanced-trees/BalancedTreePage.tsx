import VisualizerLayout from '@/components/VisualizerLayout';
import BalancedTreeCanvas from './components/BalancedTreeCanvas';
import BalancedTreeControls from './components/BalancedTreeControls';
import { useBalancedTree } from './hooks/useBalancedTree';

export default function BalancedTreePage() {
  const {
    treeType,
    changeTreeType,
    displayRoot,
    highlightIds,
    description,
    steps,
    stepIndex,
    canGoNext,
    canGoPrev,
    inputValue,
    setInputValue,
    history,
    speed,
    setSpeed,
    isPlaying,
    generateRandom,
    doInsert,
    doDelete,
    nextStep,
    prevStep,
  } = useBalancedTree();

  return (
    <VisualizerLayout chapter="foundations" title="Balanced Trees">
      <div className="demo-canvas">
        <BalancedTreeCanvas
          root={displayRoot}
          treeType={treeType}
          highlightIds={highlightIds}
        />
      </div>
      <BalancedTreeControls
        treeType={treeType}
        changeTreeType={changeTreeType}
        inputValue={inputValue}
        setInputValue={setInputValue}
        description={description}
        stepIndex={stepIndex}
        totalSteps={steps.length}
        canGoNext={canGoNext}
        canGoPrev={canGoPrev}
        history={history}
        speed={speed}
        setSpeed={setSpeed}
        isPlaying={isPlaying}
        onInsert={doInsert}
        onDelete={doDelete}
        onNextStep={nextStep}
        onPrevStep={prevStep}
        onGenerateRandom={generateRandom}
      />
    </VisualizerLayout>
  );
}
