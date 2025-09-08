
export default function PaperLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      {/* If your navbar is fixed, add top padding so content isn't hidden */}
      <div className="mx-auto max-w-4xl px-6 py-10">
        {children}
      </div>
    </div>
  );
}
