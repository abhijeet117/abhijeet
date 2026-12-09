import type { Project } from "../lib/types";

// Summaries are the repository descriptions; stacks are read from each repo's package.json files.
export const projects: readonly Project[] = [
  {
    name: "mini-figma-editor",
    summary:
      "A browser-based visual design editor inspired by Figma. Supports draggable elements, resizing, rotation, layers, multi-page layouts, undo/redo, keyboard controls, localStorage persistence, and export to JSON and HTML.",
    stack: ["JavaScript", "HTML", "CSS"],
    repoUrl: "https://github.com/abhijeet117/mini-figma-editor",
    liveUrl: "https://mini-figma-editor-sigma.vercel.app",
  },
  {
    name: "movielly",
    summary: "A full stack movie review platform using the TMDB API.",
    stack: ["React", "Redux Toolkit", "Express", "MongoDB", "JWT", "Docker Compose"],
    repoUrl: "https://github.com/abhijeet117/movielly",
  },
  {
    name: "lovellylilly",
    summary:
      "A reasoning model experiment: an Express backend built on LangChain with OpenAI, Google, Mistral and other model providers, and a React frontend.",
    stack: ["React", "Express", "MongoDB", "LangChain", "Socket.IO"],
    repoUrl: "https://github.com/abhijeet117/lovellylilly",
  },
];
