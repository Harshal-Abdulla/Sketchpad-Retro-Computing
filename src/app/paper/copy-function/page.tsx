import ChapterPage from "@/components/ChapterPage";

export default function CopyFunctionPage() {
  return (
    <ChapterPage
      title="BUILDING A DRAWING, THE COPY FUNCTION"
      content={`The copy function transformed Sketchpad from a simple sketching tool into a true design system. 
Users could duplicate shapes and structures instead of redrawing them from scratch. 
Together with recursion, this enabled complex diagrams to be built systematically. 

By thinking in terms of “construct, copy, assemble,” Sutherland made drawing a computational activity. 
Engineers could rapidly design bridges, circuits, or machines, and then alter them with a few edits. 
This workflow prefigured modern CAD’s block libraries and reusable templates, saving both time and effort.`}
    />
  );
}
