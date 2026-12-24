import "./globals.css";
export const metadata = { title: "Friendly", description: "Friendly: your to do list and daily planner" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
