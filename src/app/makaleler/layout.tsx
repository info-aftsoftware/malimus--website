export default function MakalelerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  /* Navbar ve Footer kök layout'ta (src/app/layout.tsx) render ediliyor;
     burada tekrarlanmamalı. */
  return <main className="min-h-screen">{children}</main>;
}
