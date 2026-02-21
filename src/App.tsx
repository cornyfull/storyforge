import { RouterProvider } from "react-router";
import { router } from "./routes";
import { StoryForgeProvider } from "./components/storyforge/StoryForgeStore";

export default function App() {
  return (
    <StoryForgeProvider>
      <RouterProvider router={router} />
    </StoryForgeProvider>
  );
}
