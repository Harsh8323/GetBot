import "./style.css";
export const metadata = {
  title: "GetBot Studio",
  description: "Turn your website into a conversational assistant.",
};
export default function Layout({ children }) {
  return (
    <html lang="en">
      <head>
        <script src="/config.js"></script>
      </head>
      <body>{children}</body>
    </html>
  );
}
