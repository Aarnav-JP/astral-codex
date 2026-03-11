import "./globals.css";
import Sidebar from "@/components/layout/Sidebar";
import MobileNav from "@/components/layout/MobileNav";
import { ToastProvider } from "@/components/ui/Toast";

export const metadata = {
  title: "AstralCodex — Your Personal Collection",
  description: "A personal record keeper for everything in your life. Track restaurants, movies, books, places, and more with ratings and notes.",
  keywords: "personal collection, record keeper, life journal, ratings, reviews",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <ToastProvider>
          <div className="app-container">
            <Sidebar />
            <main className="main-content">
              {children}
            </main>
            <MobileNav />
          </div>
        </ToastProvider>
      </body>
    </html>
  );
}
