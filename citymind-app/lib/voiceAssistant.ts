export function speakBriefing(text: string) {
  if (typeof window === "undefined") return;
  const synth = window.speechSynthesis;
  if (synth.speaking) {
    synth.cancel();
    return;
  }
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = "en-IN";
  utter.rate = 0.95;
  utter.pitch = 1;
  const voices = synth.getVoices();
  const preferred = voices.find(v => v.lang.startsWith("en") && v.name.includes("Google"));
  if (preferred) utter.voice = preferred;
  synth.speak(utter);
}

export function generateBriefingText(
  cityName: string,
  temp: number,
  desc: string,
  precip: number,
  aqi: number,
  overall: number,
  label: string
): string {
  let text = `CityMind briefing for ${cityName}. `;
  text += `Current temperature is ${temp} degrees Celsius with ${desc}. `;
  if (precip > 0) text += `Precipitation is ${precip} millimeters per hour. `;
  text += `Air Quality Index is ${aqi}. `;
  text += `Overall urban safety score is ${overall} out of 100, rated as ${label}. `;
  if (overall >= 60) text += `Caution is advised. Avoid non-essential outdoor travel. `;
  else if (overall >= 35) text += `Proceed with moderate caution and monitor updates. `;
  else text += `Conditions are safe for normal city activities. `;
  return text;
}
