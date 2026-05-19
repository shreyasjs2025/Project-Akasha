import { PortfolioProgressChart } from "./PortfolioProgressChart";
import { PROJECTS, type Persona } from "./data";
import { TransmissionNetworkGraph } from "./TransmissionNetworkGraph";


interface ProjectsPageProps {
  onSelectProject: (id: string) => void;
  selectedProjectId: string | null;
  persona: Persona;
  favoriteProjectIds?: Set<string>;
  onToggleFavorite?: (id: string) => void;
}

export function ProjectsPage({ onSelectProject, selectedProjectId, persona, favoriteProjectIds, onToggleFavorite }: ProjectsPageProps) {
  const selectedProject = selectedProjectId ? PROJECTS.find((project) => project.id === selectedProjectId) : null;

  if (selectedProject) {
    return <TransmissionNetworkGraph project={selectedProject} />;
  }

  return <PortfolioProgressChart />;
}
