import VisualizerLayout from '@/components/VisualizerLayout';
import Grid from './components/Grid/Grid';
import Controls from './components/Controls/Controls';
import Legend from './components/Controls/Legend';
import { useGrid } from './hooks/useGrid';
import { useVisualization } from './hooks/useVisualization';

export default function GraphTraversalPage() {
  const {
    grid,
    startPos,
    endPos,
    drawMode,
    setDrawMode,
    resetGrid,
    clearVisualization,
    handleNodeInteraction,
    setNodeType,
    generateMaze,
  } = useGrid();

  const {
    algorithm,
    setAlgorithm,
    speed,
    setSpeed,
    isRunning,
    isFinished,
    visitedCount,
    pathLength,
    soundEnabled,
    toggleSound,
    visualize,
    stopVisualization,
  } = useVisualization({ grid, startPos, endPos, setNodeType, clearVisualization });

  return (
    <VisualizerLayout chapter="algorithms" title="Graph Traversal">
      <div className="demo-canvas">
        <Grid
          grid={grid}
          isRunning={isRunning}
          handleNodeInteraction={handleNodeInteraction}
        />
        <Legend />
      </div>
      <Controls
        algorithm={algorithm}
        setAlgorithm={setAlgorithm}
        speed={speed}
        setSpeed={setSpeed}
        drawMode={drawMode}
        setDrawMode={setDrawMode}
        isRunning={isRunning}
        isFinished={isFinished}
        visitedCount={visitedCount}
        pathLength={pathLength}
        onVisualize={visualize}
        onStop={stopVisualization}
        onReset={resetGrid}
        onClearVisualization={clearVisualization}
        onGenerateMaze={generateMaze}
        soundEnabled={soundEnabled}
        onToggleSound={toggleSound}
      />
    </VisualizerLayout>
  );
}
