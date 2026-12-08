import { ogImage, ogSize } from "@/lib/og";

export const alt = "Deepak Nayak, Lead Engineer";
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return ogImage({
    title: "Deepak Nayak",
    subtitle:
      "Lead engineer in Bengaluru. First engineer at ClearFeed, now leading its backend team. Notes on integrations, reliability, Postgres and coding agents.",
  });
}
