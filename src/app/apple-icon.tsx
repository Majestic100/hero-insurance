import { ImageResponse } from "next/og";

/** Home screen icon on iPhone: a white B on the brand blue (a stand-in until there is a real icon), like icon.svg. */
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", background: "#005691" }}>
      <svg width="180" height="180" viewBox="0 0 180 180">
        <path
          fill="#ffffff"
          transform="translate(46.3 136.08) scale(0.061852)"
          d="M116 0V-1490H734Q900 -1490 1013 -1442Q1126 -1394 1182 -1310Q1239 -1225 1239 -1112Q1239 -1027 1204 -960Q1168 -894 1106 -850Q1043 -807 962 -790V-774Q1051 -771 1128 -726Q1204 -682 1250 -603Q1297 -524 1297 -416Q1297 -296 1236 -202Q1176 -108 1061 -54Q946 0 780 0ZM469 -285H697Q816 -285 872 -330Q929 -376 929 -456Q929 -514 902 -557Q875 -600 824 -624Q774 -647 704 -647H469ZM469 -876H674Q733 -876 780 -896Q826 -916 852 -954Q879 -991 879 -1045Q879 -1120 825 -1164Q771 -1208 680 -1208H469Z"
        />
      </svg>
    </div>,
    size,
  );
}
