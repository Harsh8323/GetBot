import type { ReactNode, SVGProps } from "react";

const base: SVGProps<SVGSVGElement> = {
  width: 16,
  height: 16,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
};
const make = (paths: ReactNode) =>
  function Icon({ size = 16, ...props }) {
    return (
      <svg {...base} width={size} height={size} {...props}>
        {paths}
      </svg>
    );
  };

export const ArrowRight = make(<path d="M5 12h14M13 6l6 6-6 6" />);
export const ArrowDownRight = make(<path d="M7 7l10 10M17 9v8H9" />);
export const ArrowUp = make(<path d="M12 19V5M6 11l6-6 6 6" />);
export const ArrowLeft = make(<path d="M19 12H5M11 18l-6-6 6-6" />);
export const Plus = make(<path d="M12 5v14M5 12h14" />);
export const Globe = make(
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
  </>,
);
export const Search = make(
  <>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </>,
);
export const Sparkle = make(
  <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6.3 6.3l2.5 2.5M15.2 15.2l2.5 2.5M6.3 17.7l2.5-2.5M15.2 8.8l2.5-2.5" />,
);
export const Wand = make(
  <>
    <path d="m15 4 1 2 2 1-2 1-1 2-1-2-2-1 2-1zM19 13l.6 1.4L21 15l-1.4.6L19 17l-.6-1.4L17 15l1.4-.6z" />
    <path d="M3 21 13 11" />
  </>,
);
export const Sliders = make(
  <path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0M14 4v4M8 10v4M16 16v4" />,
);
export const Code = make(<path d="m8 8-4 4 4 4M16 8l4 4-4 4M14 5l-4 14" />);
export const Bot = make(
  <>
    <rect x="4" y="7" width="16" height="12" rx="4" />
    <path d="M12 3v4M9 13h.01M15 13h.01" />
  </>,
);
export const Inbox = make(
  <>
    <path d="M3 13h5l1.5 3h5L16 13h5" />
    <path d="M5.5 5h13L21 13v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5z" />
  </>,
);
export const User = make(
  <>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21a8 8 0 0 1 16 0" />
  </>,
);
export const Copy = make(
  <>
    <rect x="9" y="9" width="12" height="12" rx="2.5" />
    <path d="M5 15H4.5A1.5 1.5 0 0 1 3 13.5v-9A1.5 1.5 0 0 1 4.5 3h9A1.5 1.5 0 0 1 15 4.5V5" />
  </>,
);
export const External = make(
  <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />,
);
export const Phone = make(
  <>
    <rect x="7" y="2.5" width="10" height="19" rx="2.5" />
    <path d="M11 18.5h2" />
  </>,
);
export const Monitor = make(
  <>
    <rect x="2.5" y="4" width="19" height="13" rx="2" />
    <path d="M8 21h8M12 17v4" />
  </>,
);
export const Refresh = make(
  <path d="M20 11a8 8 0 0 0-14.6-4.5L4 8M4 4v4h4M4 13a8 8 0 0 0 14.6 4.5L20 16M20 20v-4h-4" />,
);
export const Mail = make(
  <>
    <rect x="3" y="5" width="18" height="14" rx="2.5" />
    <path d="m4 7 8 6 8-6" />
  </>,
);
export const Check = make(<path d="m5 12.5 4.5 4.5L19 7.5" />);
export const ChevronDown = make(<path d="m6 9 6 6 6-6" />);
export const LogOut = make(
  <path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 16l-4-4 4-4M6 12h10" />,
);
export const Message = make(
  <path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4.2A8 8 0 1 1 20 12z" />,
);
export const Alert = make(
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 8v4.5M12 16h.01" />
  </>,
);

export function Logo({ size = 28 }) {
  const bg = { fill: "var(--logo-bg, #20231f)" };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      aria-hidden="true"
      className="logo"
    >
      <rect width="32" height="32" rx="8" style={bg} />
      <path
        d="M9 11.5a3.5 3.5 0 0 1 3.5-3.5h7a3.5 3.5 0 0 1 3.5 3.5v5a3.5 3.5 0 0 1-3.5 3.5H15l-4 3.5V20h-.5A1.5 1.5 0 0 1 9 18.5z"
        style={{ fill: "var(--logo-fg, #fff)" }}
      />
      <circle cx="13.6" cy="14" r="1.25" style={bg} />
      <circle cx="18.4" cy="14" r="1.25" style={bg} />
    </svg>
  );
}
