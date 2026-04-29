import { useRef } from "react";
import ModelViewer from "./ModelViewer";

const colors = {
  indigo: "#1A0A2E",
  gold: "#B8860B",
  saffron: "#FF6B35",
  cream: "#FFF8F0",
};

function formatNumber(value) {
  return Number(value || 0).toLocaleString();
}

function downloadFile(url, filename) {
  if (!url) {
    return;
  }

  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
}

function StatItem({ label, value }) {
  return (
    <div>
      <div
        style={{
          color: "rgba(184,134,11,0.58)",
          fontFamily: '"Courier New", monospace',
          fontSize: "14px",
          letterSpacing: "0.1em",
          marginBottom: "8px",
        }}
      >
        {label}
      </div>
      <div
        style={{
          color: colors.gold,
          fontFamily: "Georgia, serif",
          fontSize: "28px",
          fontWeight: 500,
        }}
      >
        {value}
      </div>
    </div>
  );
}

export default function ResultViewer({
  beforeUrl,
  afterUrl,
  metadata = {},
  onNewReconstruction,
}) {
  const cameraRef = useRef({});
  const confidence = `${(Number(metadata.confidence || 0) * 100).toFixed(1)}%`;

  return (
    <section
      style={{
        minHeight: "100vh",
        background: colors.indigo,
        color: colors.cream,
        padding: "24px 24px 0",
      }}
    >
      <header
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "24px",
          border: `1px solid rgba(184,134,11,0.35)`,
          background: colors.indigo,
          padding: "20px 24px",
        }}
      >
        <div>
          <div
            style={{
              color: colors.gold,
              fontFamily: '"Courier New", monospace',
              fontSize: "15px",
              letterSpacing: "0.15em",
              textTransform: "uppercase",
            }}
          >
            RECONSTRUCTION COMPLETE
          </div>
          <h1
            style={{
              color: colors.gold,
              fontFamily: "Georgia, serif",
              fontSize: "34px",
              fontWeight: 400,
              margin: "8px 0 0",
            }}
          >
            Before / After 3D Viewer
          </h1>
        </div>

        <button
          type="button"
          onClick={onNewReconstruction}
          style={{
            border: `1px solid ${colors.saffron}`,
            background: colors.saffron,
            color: colors.cream,
            cursor: "pointer",
            fontFamily: "Georgia, serif",
            fontSize: "15px",
            letterSpacing: "0.12em",
            padding: "14px 30px",
            textTransform: "uppercase",
          }}
        >
          NEW RECONSTRUCTION
        </button>
      </header>

      <div
        style={{
          display: "flex",
          height: "max(600px, calc(100vh - 220px))",
          marginTop: "18px",
          width: "100%",
        }}
      >
        <div
          style={{
            position: "relative",
            width: "50%",
            height: "100%",
            border: `1px solid ${colors.gold}`,
            background: colors.indigo,
          }}
        >
          <div
            style={{
              position: "absolute",
              left: "12px",
              top: "10px",
              zIndex: 2,
              color: colors.gold,
              fontFamily: '"Courier New", monospace',
              fontSize: "15px",
              fontWeight: "bold",
              letterSpacing: "0.12em",
            }}
          >
            ORIGINAL · DAMAGED
          </div>
          <ModelViewer
            url={beforeUrl}
            mode="before"
            syncRef={cameraRef}
            isLoading={false}
          />
        </div>

        <div
          style={{
            width: "1px",
            background: colors.gold,
            opacity: 0.75,
          }}
        />

        <div
          style={{
            position: "relative",
            width: "50%",
            height: "100%",
            border: `1px solid ${colors.saffron}`,
            background: colors.indigo,
          }}
        >
          <div
            style={{
              position: "absolute",
              right: "12px",
              top: "12px",
              zIndex: 10,
              color: colors.saffron,
              fontFamily: '"Courier New", monospace',
              fontSize: "15px",
              fontWeight: "bold",
              letterSpacing: "0.12em",
            }}
          >
            RECONSTRUCTED · COMPLETE
          </div>
          <ModelViewer
            url={afterUrl}
            mode="after"
            syncRef={cameraRef}
            isLoading={false}
          />
        </div>
      </div>

      <div
        style={{
          background: colors.indigo,
          border: `1px solid ${colors.gold}`,
          marginTop: "18px",
          padding: "20px 24px",
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
            gap: "20px",
          }}
        >
          <StatItem
            label="COMPONENT"
            value={metadata.component_class || "Unknown"}
          />
          <StatItem
            label="ORIGINAL PTS"
            value={formatNumber(metadata.before_points)}
          />
          <StatItem
            label="RECONSTRUCTED PTS"
            value={formatNumber(metadata.after_points)}
          />
          <StatItem label="CONFIDENCE" value={confidence} />
        </div>
      </div>

      <div
        style={{
          display: "flex",
          gap: "14px",
          marginTop: "16px",
        }}
      >
        <button
          type="button"
          onClick={() => downloadFile(beforeUrl, "original.ply")}
          style={{
            border: `1px solid ${colors.saffron}`,
            background: "transparent",
            color: colors.saffron,
            cursor: "pointer",
            fontFamily: "Georgia, serif",
            fontSize: "15px",
            letterSpacing: "0.05em",
            padding: "12px 34px",
          }}
        >
          Download Original .PLY
        </button>
        <button
          type="button"
          onClick={() => downloadFile(afterUrl, "reconstructed.obj")}
          style={{
            border: `1px solid ${colors.saffron}`,
            background: "transparent",
            color: colors.saffron,
            cursor: "pointer",
            fontFamily: "Georgia, serif",
            fontSize: "15px",
            letterSpacing: "0.05em",
            padding: "12px 34px",
          }}
        >
          Download Reconstructed .OBJ
        </button>
      </div>
    </section>
  );
}
