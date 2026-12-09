import type { Metadata } from "next";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { AuthProvider } from "@/lib/auth";
import { FavoritesProvider } from "@/lib/favorites";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "CarReview — характеристики, болячки и отзывы владельцев",
    template: "%s · CarReview",
  },
  description:
    "Каталог автомобилей с техническими характеристиками, комплектациями, типичными неисправностями и отзывами владельцев.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body className="flex min-h-screen flex-col">
        <AuthProvider>
          <FavoritesProvider>
            <Header />
            <main id="content" className="flex-1">
              {children}
            </main>
            <Footer />
          </FavoritesProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
