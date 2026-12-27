declare global {
  interface Window {
    onYouTubeIframeAPIReady?: () => void; // YouTube calls it when its script is there
  }
}

let script: Promise<void> | null = null;

/** YouTube's own script. The browser gets it only when someone opens a lesson. */
export function loadYouTube() {
  script ??= new Promise((resolve, reject) => {
    window.onYouTubeIframeAPIReady = resolve;
    const element = document.createElement("script");
    element.src = "https://www.youtube.com/iframe_api";
    element.onerror = () => {
      script = null; // the next lesson tries again
      reject(new Error("YouTube did not load. Check your connection."));
    };
    document.head.appendChild(element);
  });
  return script;
}
