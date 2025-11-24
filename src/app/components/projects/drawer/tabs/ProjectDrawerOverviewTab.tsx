"use client";

import type { Project } from "@/types/project";
import MiniProjectDetail from "../../MiniProjectDetail";

interface Props {
  project: Project;
}

export default function ProjectDrawerOverviewTab({ project }: Props) {
  return <MiniProjectDetail project={project} />;
}
