import { createBrowserRouter } from "react-router";

function HydrateFallback() {
  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#0a0a0a",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "'Departure Mono', monospace",
        color: "#00ff00",
        fontSize: "1.2rem",
        textShadow: "0 0 10px rgba(0,255,0,0.3)",
      }}
    >
      LOADING SYSTEM...
    </div>
  );
}

export const router = createBrowserRouter([
  {
    path: "/",
    lazy: async () => {
      const { Welcome } = await import("./components/storyforge/Welcome");
      return { Component: Welcome };
    },
    hydrateFallbackElement: <HydrateFallback />,
  },
  {
    path: "/dashboard",
    lazy: async () => {
      const { Dashboard } = await import("./components/storyforge/Dashboard");
      return { Component: Dashboard };
    },
    hydrateFallbackElement: <HydrateFallback />,
  },
  {
    path: "/storyboards/:id",
    lazy: async () => {
      const { EditorShell } = await import("./components/storyforge/EditorShell");
      return { Component: EditorShell };
    },
    hydrateFallbackElement: <HydrateFallback />,
    children: [
      {
        index: true,
        lazy: async () => {
          const { StoryboardEditor } = await import("./components/storyforge/StoryboardEditor");
          return { Component: StoryboardEditor };
        },
      },
    ],
  },
  {
    path: "/portfolio",
    lazy: async () => {
      const { FolderPortfolio } = await import("./components/storyforge/FolderPortfolio");
      return { Component: FolderPortfolio };
    },
    hydrateFallbackElement: <HydrateFallback />,
  },
  {
    path: "/shared/:shareId",
    lazy: async () => {
      const { SharedViewer } = await import("./components/storyforge/SharedViewer");
      return { Component: SharedViewer };
    },
    hydrateFallbackElement: <HydrateFallback />,
  },
  {
    path: "*",
    lazy: async () => {
      const { NotFound } = await import("./components/storyforge/NotFound");
      return { Component: NotFound };
    },
    hydrateFallbackElement: <HydrateFallback />,
  },
]);
