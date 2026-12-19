import { ImageResponse } from "next/og";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#000000",
          color: "#FFFFFF",
          padding: "72px",
          fontFamily: "sans-serif",
          border: "1px solid #1F1F24",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: "1px solid #1F1F24",
            paddingBottom: "28px",
          }}
        >
          <span
            style={{
              fontSize: 22,
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              color: "#A1A1AA",
            }}
          >
            SVERIGES BYGGARNÄTVERK
          </span>
          <span
            style={{
              fontSize: 20,
              color: "#34D399",
              fontWeight: 700,
            }}
          >
            LIVE · 2026
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              display: "flex",
              fontSize: 120,
              fontWeight: 900,
              letterSpacing: "-0.04em",
              lineHeight: 0.95,
            }}
          >
            <span>WIRED</span>
            <span style={{ color: "#71717A" }}>.IN</span>
          </div>
          <p
            style={{
              fontSize: 34,
              lineHeight: 1.35,
              color: "#D4D4D8",
              maxWidth: "880px",
              margin: 0,
            }}
          >
            Nätverket för unga svenska entreprenörer, appskapare, e-handlare och
            investerare. Dela projekt, följ intäkter och väx snabbare.
          </p>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "32px",
            borderTop: "1px solid #1F1F24",
            paddingTop: "28px",
            fontSize: 22,
            color: "#A1A1AA",
          }}
        >
          <span>Projektprofiler</span>
          <span>·</span>
          <span>Realtidsflöde</span>
          <span>·</span>
          <span>Direktmeddelanden</span>
          <span>·</span>
          <span>Proffshjälp</span>
        </div>
      </div>
    ),
    size
  );
}
