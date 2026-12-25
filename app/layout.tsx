import "@fontsource-variable/fraunces";
import "@fontsource-variable/lora";
import "@fontsource-variable/lora/wght-italic.css";
import "@fontsource-variable/nunito-sans";
import "@fontsource-variable/caveat";
import "@fontsource/allura";
import "./globals.css";
import "./night.css";
import "./winter.css";
import "./book-dialogs.css";
export const metadata = {
  title: "The Little World of Gabriel & Paula",
  robots: { index: false, follow: false },
};
export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#19362f",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ro">
      <body data-drawn="true">{children}</body>
    </html>
  );
}
