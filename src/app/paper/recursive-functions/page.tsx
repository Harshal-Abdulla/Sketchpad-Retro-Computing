import ChapterPage from "@/components/ChapterPage";

export default function RecursiveFunctionsPage() {
  return (
    <ChapterPage
      title="RECURSIVE FUNCTIONS"
      content={`One of Sketchpad’s most astonishing innovations was recursion. 
Users could define a small drawing (like a hexagon) and then reuse it inside larger designs. 
Every instance remained linked: if the master was updated, all copies updated automatically. 

This was a leap of abstraction in design. 
It showed that computers could manage hierarchies and symbolic relationships, 
not just raw numbers. The concept foreshadowed object-oriented programming, 
modular CAD symbols, and modern software reuse. 
Sutherland had, without knowing it, planted the seeds of structured programming and reusable design.`}
    />
  );
}
