import "./globals.css";
import "./site.css";
import "./thanks.css";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
