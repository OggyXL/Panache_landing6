import { ImageResponse } from "next/og";

export const alt = "BachatRasoi: Aaj kya banaye?";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const BOWLS = [
  [205, 205, "#eaa400"], [205, 80, "#d9402e"], [313, 143, "#f5f1e6"], [313, 267, "#2c7a3b"], [205, 330, "#d9b36a"], [97, 267, "#b8557c"], [97, 143, "#6dae3e"],
] as const;

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", background: "#431c54", color: "#fff", padding: "0 80px" }}>
        <div style={{ display: "flex", flexDirection: "column", width: 600 }}>
          <div style={{ fontSize: 40, fontWeight: 700 }}>BachatRasoi</div>
          <div style={{ fontSize: 104, fontWeight: 800, color: "#f7bd1e", lineHeight: 1, marginTop: 28 }}>Aaj kya banaye?</div>
          <div style={{ fontSize: 36, marginTop: 32, lineHeight: 1.3 }}>Indian recipes from the ingredients you already have</div>
        </div>
        <div style={{ display: "flex", position: "relative", width: 410, height: 410, borderRadius: 410, background: "#c9d1d4", border: "10px solid #eef2f3" }}>
          {BOWLS.map(([x, y, color]) => (
            <div key={`${x}-${y}`} style={{ position: "absolute", left: x - 63, top: y - 63, width: 106, height: 106, borderRadius: 106, background: color, border: "7px solid #f7fafa" }} />
          ))}
        </div>
      </div>
    ),
    size,
  );
}
