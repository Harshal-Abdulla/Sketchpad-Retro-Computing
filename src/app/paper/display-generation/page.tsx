import ChapterPage from "@/components/ChapterPage";

export default function DisplayGenerationPage() {
  return (
    <ChapterPage
      title="DISPLAY GENERATION"
      content={`Sketchpad’s display was not static. Using vector graphics, the TX-2 continuously redrew lines and circles many times a second. 
This real-time refresh created a stable, interactive canvas. 

Sutherland’s display routines were clever: they minimized flicker, managed limited memory, and kept the picture sharp. 
More importantly, they reframed the computer screen as an active, living surface for exploration — 
not just a printout device. This concept directly inspired the development of computer monitors, 
graphics terminals, and ultimately every GUI display we use today.`}
    />
  );
}
