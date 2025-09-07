export async function analyzeImage(imagePath) {
  return [
    {
      text: "Low contrast between text and background",
      coords: { x: 100, y: 200, width: 250, height: 40 },
      severity: "high",
      roleTags: ["designer", "developer"],
    },
    {
      text: "Button placement might confuse users",
      coords: { x: 400, y: 600, width: 120, height: 50 },
      severity: "medium",
      roleTags: ["pm", "reviewer"],
    },
  ];
};