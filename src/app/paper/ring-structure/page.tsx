import ChapterPage from "@/components/ChapterPage";

export default function RingStructurePage() {
  return (
    <ChapterPage
      title="RING STRUCTURE"
      content={`Behind the scenes, Sketchpad needed a way to manage complex drawings without losing track of connections. 
Sutherland designed an elegant “ring structure” data model, where each graphical element (points, lines, circles) 
was linked into a chain-like structure. This made traversing and updating the drawing efficient. 

At a time when memory was scarce and programming languages were primitive, Sutherland’s data structures were remarkably forward-thinking. 
They anticipated modern object-oriented and linked-data approaches. 
The ring structure allowed Sketchpad to remain fast and interactive, even on the limited TX-2 hardware.`}
    />
  );
}
