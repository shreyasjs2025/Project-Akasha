import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { PortfolioProgressChart } from "./PortfolioProgressChart";
import { OrthoView3D } from "./OrthoView3D";
import { PROJECTS } from "./data";
import type { SimScenario } from "./ailab/SimulationWorkflow";

interface ProjectsMapViewProps {
  selectedProjectId: string | null;
  onSelectProject: (id: string) => void;
  onSelectMapState?: (stateName: string | null) => void;
  selectedMapState?: string | null;
  onRunSimulation?: (scenario: SimScenario) => void;
  /** Increment to force re-show ortho view (e.g. from drone survey timeline) */
  forceShowOrthoKey?: number;
}

export function ProjectsMapView({
  selectedProjectId,
  onSelectProject,
  onSelectMapState,
  selectedMapState,
  onRunSimulation,
  forceShowOrthoKey,
}: ProjectsMapViewProps) {
  const [dismissedOrthoId, setDismissedOrthoId] = useState<string | null>(null);

  // Reset dismiss when a different project is selected
  useEffect(() => {
    if (selectedProjectId && selectedProjectId !== dismissedOrthoId) {
      setDismissedOrthoId(null);
    }
    if (!selectedProjectId) {
      setDismissedOrthoId(null);
    }
  }, [selectedProjectId]);

  // Force re-show ortho when triggered from drone survey timeline
  useEffect(() => {
    if (forceShowOrthoKey && forceShowOrthoKey > 0) {
      setDismissedOrthoId(null);
    }
  }, [forceShowOrthoKey]);

  const selectedProj = selectedProjectId ? PROJECTS.find(p => p.id === selectedProjectId) : null;
  const showOrtho = !!(selectedProj && dismissedOrthoId !== selectedProjectId);

  return (
    <div className="w-full h-full relative" style={{ padding: "20px" }}>
      <AnimatePresence mode="wait">
        {showOrtho && selectedProj ? (
          <motion.div
            key={`ortho-${selectedProj.id}`}
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
          >
            <OrthoView3D
              project={selectedProj}
              onClose={() => setDismissedOrthoId(selectedProj.id)}
              onBackToMap={() => onSelectProject(selectedProj.id)}
            />
          </motion.div>
        ) : (
          <motion.div
            key="chart"
            className="w-full h-full"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
          >
            <PortfolioProgressChart />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
