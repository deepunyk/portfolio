import { ImageResponse } from "next/og";

export const ogSize = { width: 1200, height: 630 };

// Plain card in the site's palette: a title, a short line under it, and the site name.
export function ogImage({ title, subtitle }: { title: string; subtitle: string }) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "#faf8f3",
          color: "#1c1d1b",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ fontSize: title.length > 60 ? 56 : 68, lineHeight: 1.15, letterSpacing: -1 }}>
            {title}
          </div>
          <div style={{ fontSize: 30, lineHeight: 1.4, color: "#64655f" }}>{subtitle}</div>
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            borderTop: "2px solid #e4e0d6",
            paddingTop: 28,
            fontSize: 26,
            color: "#0f766e",
          }}
        >
          <span>Deepak Nayak</span>
          <span style={{ color: "#8f908a" }}>deepaknayak.online</span>
        </div>
      </div>
    ),
    ogSize,
  );
}
