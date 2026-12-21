// Brand colours per client, read from each client's brand guideline sheet (section "Colour palette") in the team's
// Google Drive folder (Dec 2026). a / b = the two accents used on the case page (on Hurfi's dark base design);
// logoBg = the chip behind the logo ("light" or "dark", whichever the logo file is made for).
// Media (images, videos, sizes) come from case-media.json, written by the asset script (see case_studies.mjs).

export const BRAND = {
  squoobee: { a: "#5B4DFF", b: "#FFC83D", logoBg: "light",
    colors: [["Squoobee Blue", "#5B4DFF"], ["Honey Pop", "#FFC83D"], ["Bubblegum", "#FF6FAE"], ["Mint Bounce", "#66DCCB"], ["Soft Cream", "#FFF8EC"], ["Squoobee Ink", "#211D35"]] },
  "ieye-magnet": { a: "#E6E6E6", b: "#999999", logoBg: "light",
    colors: [["Jet Black", "#0A0A0A"], ["Night", "#0D0B10"], ["Graphite", "#202126"], ["Pure White", "#FFFFFF"], ["Silver Grey", "#999999"], ["Paper Grey", "#E6E6E6"]] },
  "real-sign": { a: "#6D1A24", b: "#E7C3C7", logoBg: "light",
    colors: [["Maroon", "#6D1A24"], ["Deep Maroon", "#4F1219"], ["Soft Rose", "#E7C3C7"], ["Ink Black", "#121212"], ["Slate Text", "#1F2937"], ["Line Grey", "#D4D4D4"], ["Light Grey", "#F4F4F4"], ["White", "#FFFFFF"]] },
  zaiax: { a: "#FFA904", b: "#1E9E45", logoBg: "dark",
    colors: [["Zaiax Black", "#000000"], ["Zaiax Amber", "#FFA904"], ["Forest", "#103F15"], ["Sage", "#B5C9BD"], ["Stone", "#F4F1EC"], ["Order Green", "#1E9E45"]] },
  "cendria-health": { a: "#087884", b: "#D1923A", logoBg: "light",
    colors: [["Deep Teal", "#004450"], ["Cendria Teal", "#087884"], ["Amber", "#D1923A"], ["Ink", "#0B1820"], ["Button Teal", "#1F6A68"], ["Soft Gold", "#C5A86A"], ["Ivory", "#F3F0EA"]] },
  "get-a-drip-manila": { a: "#0B7A86", b: "#C88D3B", logoBg: "light",
    colors: [["Ink", "#0B1820"], ["Cendria Petrol", "#054450"], ["Clinic Teal", "#1F6A68"], ["Helix Teal", "#0B7A86"], ["Antique Gold", "#9C8047"], ["Amber", "#C88D3B"], ["Linen", "#F3F0EA"], ["Slate", "#5C6B73"], ["White", "#FFFFFF"]] },
  bwba: { a: "#CC9C42", b: "#5F6F64", logoBg: "light",
    colors: [["Deep Charcoal", "#1A1A1A"], ["Soft Ivory", "#F5F3EF"], ["Muted Gold", "#C6A96B"], ["Deep Sage Green", "#5F6F64"], ["Warm Nude", "#D8C3A5"], ["Forest Green", "#12301E"], ["Button Gold", "#CC9C42"], ["Cream", "#FAF7EE"]] },
  "rabby-slo": { a: "#FAF402", b: "#D50000", logoBg: "dark",
    colors: [["Black", "#000000"], ["Yellow", "#FAF402"], ["Red", "#D50000"], ["Teal", "#0D5D50"], ["Blush", "#F5B7B8"], ["Neutral", "#F2F2F2"]] },
};
