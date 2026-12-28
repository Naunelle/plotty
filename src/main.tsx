import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import { freshDefaultCards } from "./model/cards.ts";
import { newStory } from "./model/story.ts";
import { Project } from "./state/project.ts";
import "./theme/theme.css";
import "./theme/base.css";

const project = new Project(newStory(freshDefaultCards));

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App project={project} />
  </StrictMode>,
);
