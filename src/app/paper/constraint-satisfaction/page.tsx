import ChapterPage from "@/components/ChapterPage";

export default function ConstraintSatisfactionPage() {
  return (
    <ChapterPage
      title="CONSTRAINT SATISFACTION"
      content={`Perhaps the most revolutionary idea in Sketchpad was constraint satisfaction. 
Users could specify rules like “these two lines must remain parallel” or “this point must stay on this circle,” 
and the system would automatically adjust the drawing to satisfy them. 

This shifted design from geometry-by-hand to geometry-by-logic. 
Instead of micromanaging coordinates, users described relationships, and the computer handled the math. 
This concept is the foundation of parametric design, constraint-based CAD, and even symbolic algebra systems. 
Sutherland showed that a computer could be a creative partner in reasoning, not just a calculator.`}
    />
  );
}
