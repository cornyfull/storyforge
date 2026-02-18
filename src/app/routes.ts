import { createBrowserRouter } from "react-router";

export const router = createBrowserRouter([
  {
    path: "/",
    lazy: async () => {
      const { Welcome } = await import("./components/Welcome");
      return { Component: Welcome };
    },
  },
  {
    path: "/",
    lazy: async () => {
      const { StoryboardShell } = await import("./components/StoryboardShell");
      return { Component: StoryboardShell };
    },
    children: [
      {
        path: "dashboard",
        lazy: async () => {
          const { Dashboard } = await import("./components/Dashboard");
          return { Component: Dashboard };
        },
      },
      {
        path: "storyboards/:id",
        lazy: async () => {
          const { StoryboardEditor } = await import("./components/StoryboardEditor");
          return { Component: StoryboardEditor };
        },
      },
    ],
  },
]);
