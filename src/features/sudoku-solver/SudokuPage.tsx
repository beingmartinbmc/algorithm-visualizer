import VisualizerLayout from '@/components/VisualizerLayout';
import SudokuGridComponent from './components/SudokuGrid';
import SudokuControls from './components/SudokuControls';
import { useSudoku } from './hooks/useSudoku';

export default function SudokuPage() {
  const {
    gridSize,
    grid,
    stepIndex,
    totalSteps,
    isSolved,
    isGenerating,
    isEditing,
    selectedCell,
    canGoNext,
    canGoPrev,
    generate,
    nextStep,
    prevStep,
    solveComplete,
    reset,
    startCustomPuzzle,
    editCurrentPuzzle,
    lockCustomPuzzle,
    setCellValue,
    selectCell,
    evaluationResult,
    evaluate,
  } = useSudoku();

  return (
    <VisualizerLayout chapter="practice" title="Sudoku Solver">
      <div className="demo-canvas">
        <SudokuGridComponent
          grid={grid}
          gridSize={gridSize}
          isEditing={isEditing}
          selectedCell={selectedCell}
          onCellClick={selectCell}
          onCellValueChange={setCellValue}
        />
        {isEditing && (
          <p className="text-xs text-amber-300/60 animate-pulse">
            Select a cell and type {gridSize === 16 ? '1–9 or A–G' : `1–${gridSize}`}. Use 0 to clear.
          </p>
        )}
      </div>
      <SudokuControls
        gridSize={gridSize}
        stepIndex={stepIndex}
        totalSteps={totalSteps}
        isSolved={isSolved}
        isGenerating={isGenerating}
        isEditing={isEditing}
        canGoNext={canGoNext}
        canGoPrev={canGoPrev}
        evaluationResult={evaluationResult}
        onGenerate={generate}
        onNextStep={nextStep}
        onPrevStep={prevStep}
        onSolveComplete={solveComplete}
        onEvaluate={evaluate}
        onReset={reset}
        onStartCustom={startCustomPuzzle}
        onEditCurrent={editCurrentPuzzle}
        onLockCustom={lockCustomPuzzle}
      />
    </VisualizerLayout>
  );
}
