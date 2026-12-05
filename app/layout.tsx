import "./style.css";
export const metadata = {
  title: "GetBot — Turn your website into a chatbot",
  description:
    "Paste a link and GetBot turns your website into a helpful assistant you can refine in plain English and embed with one line.",
};
export const viewport = { themeColor: "#f6f5f1" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin=""
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700&family=Manrope:wght@400;500;600;700;800&family=Instrument+Serif:ital@0;1&family=Geist+Mono:wght@400;500&display=swap"
        />
        <script src="/config.js"></script>
      </head>
      <body>{children}</body>
    </html>
  );
}
