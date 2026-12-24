/*
  BLUUNBI MASTER CONFIG
  Change your room backgrounds, room tiers, and items here.
  Add image files to /assets/backgrounds/ and use their relative paths below.
*/
window.BLUUNBI_CONFIG = {
  brand: "BLUUNBI ROOM",
  tagline: "YOUR ROOM. YOUR GAMES. YOUR WORLD.",
  // Replace this with your own image, e.g. "/assets/backgrounds/struggle-room.jpg"
  defaultBackground: "",
  backgrounds: [
    { name: "1 · The Struggle Room", file: "", tier: "TIER 1 · THE STRUGGLE ROOM" },
    { name: "2 · Starter Setup", file: "", tier: "TIER 2 · STARTER SETUP" },
    { name: "3 · The Upgrade", file: "", tier: "TIER 3 · THE UPGRADE" },
    { name: "4 · Elite Setup", file: "", tier: "TIER 4 · ELITE SETUP" },
    { name: "5 · Master Luxury", file: "", tier: "TIER 5 · MASTER LUXURY" }
  ],
  room: {
    // Hotspots use percentage positions relative to the full room image.
    hotspots: {
      computer: { left: "70%", top: "53%" },
      plaques: { left: "77%", top: "27%" },
      collection: { left: "87%", top: "42%" }
    }
  },
  tiers: [
    "THE STRUGGLE ROOM",
    "STARTER SETUP",
    "THE UPGRADE",
    "ELITE SETUP",
    "MASTER LUXURY"
  ],
  starterItems: [
    { id: "starter-chair", name: "Starter Gaming Chair", category: "Furniture", owned: false, description: "Your first seat in the universe." },
    { id: "old-pc", name: "Starter PC", category: "PC", owned: true, description: "Not fast, but it's a start." },
    { id: "wood-desk", name: "Old Wooden Desk", category: "Furniture", owned: true, description: "The beginning of your setup." }
  ],
  shopItems: [
    { id: "neon-strip", name: "Blue Neon Wall Strip", category: "Lighting", price: 100, description: "A clean blue glow for your room." },
    { id: "wall-shelf", name: "Floating Display Shelf", category: "Decor", price: 150, description: "Show off collectibles and trophies." },
    { id: "gaming-chair-blue", name: "Blue Pro Gaming Chair", category: "Furniture", price: 350, description: "A serious upgrade for long sessions." },
    { id: "dual-monitor", name: "Dual Monitor Setup", category: "PC", price: 500, description: "More screen space for your universe." }
  ],
  plaques: [
    { id: "rising-star", name: "Rising Star", requirement: "Community milestone", unlocked: false },
    { id: "gaming-legend", name: "Gaming Legend", requirement: "Long-term level milestone", unlocked: false },
    { id: "community-icon", name: "Community Icon", requirement: "Bring players together", unlocked: false },
    { id: "ultimate-champion", name: "Ultimate Champion", requirement: "Elite tournament achievement", unlocked: false },
    { id: "gaming-immortal", name: "Gaming Immortal", requirement: "Extremely rare ultimate achievement", unlocked: false }
  ]
};
