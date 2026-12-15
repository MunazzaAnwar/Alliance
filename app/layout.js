import "./globals.css";
import Navbar from "@/components/Navbar";

export const metadata = {
  title: "DuskDeals",
  description: "Buy leftover food from nearby shops at a discount before they close.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        <Navbar />
        <main className="mx-auto max-w-5xl px-4 pb-32 pt-6">{children}</main>
      </body>
    </html>
  );
}
