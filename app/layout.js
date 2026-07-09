import "./globals.css";

export const metadata = {
  title: "Android Community Drama Timer",
  description: "Days since the last Android community drama.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
