import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "WebDoc",
    short_name: "WebDoc",
    description: "A free health checkup for any website.",
    start_url: "/",
    display: "standalone",
    background_color: "#f5f9f7",
    theme_color: "#0d4a35",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }, { src: "/apple-icon", sizes: "180x180", type: "image/png" }],
  };
}
