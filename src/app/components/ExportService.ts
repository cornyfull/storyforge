
import { Storyboard } from "./StoryboardStore";

/**
 * Trigger a browser download of the storyboard as a JSON file.
 */
export function exportStoryboardToJSON(storyboard: Storyboard) {
    const dataStr = JSON.stringify(storyboard, null, 2);
    const dataUri = "data:application/json;charset=utf-8," + encodeURIComponent(dataStr);

    const exportFileDefaultName = `${storyboard.title.replace(/[^a-z0-9]/gi, "_").toLowerCase()}_storyboard.json`;

    const linkElement = document.createElement("a");
    linkElement.setAttribute("href", dataUri);
    linkElement.setAttribute("download", exportFileDefaultName);
    linkElement.click();
}

/**
 * Trigger the browser print dialog to save as PDF.
 * Relies on @media print styles to hide UI elements.
 */
export function printStoryboardToPDF() {
    window.print();
}
