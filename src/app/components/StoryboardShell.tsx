import { Outlet } from "react-router";
import { StoryboardProvider } from "./StoryboardStore";

export function StoryboardShell() {
  return (
    <StoryboardProvider>
      <Outlet />
    </StoryboardProvider>
  );
}
