import { ImageResponse } from "next/og";

/** Home screen icon on iPhone: the B of the logo in white on the deep blue, filling the square (iOS rounds the corners). */
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", background: "#004A7C" }}>
      <svg width="180" height="180" viewBox="0 0 100 100">
        <path
          fill="#ffffff"
          fillRule="evenodd"
          d="M41.914 24H51.587A14.47 14.47 0 0 1 62.877 47.521A15.089 15.089 0 0 1 55.92 76H41.914A10.524 10.524 0 0 1 31.39 65.476V34.524A10.524 10.524 0 0 1 41.914 24ZM41.914 31.119H51.587A7.351 7.351 0 0 1 51.587 45.821H41.914A3.405 3.405 0 0 1 38.51 42.417V34.524A3.405 3.405 0 0 1 41.914 31.119ZM41.914 52.94H55.92A7.97 7.97 0 0 1 55.92 68.881H41.914A3.405 3.405 0 0 1 38.51 65.476V56.345A3.405 3.405 0 0 1 41.914 52.94Z"
        />
      </svg>
    </div>,
    size,
  );
}
