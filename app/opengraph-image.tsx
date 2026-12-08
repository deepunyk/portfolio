import { ogImage, ogSize } from "@/lib/og";

export const alt = "Deepak Nayak, Lead Engineer";
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return ogImage({
    title: "Deepak Nayak",
    subtitle:
      "Lead engineer in Bengaluru. Built ClearFeed's backend from an empty repo; now leads the team. Notes on integrations, reliability, Postgres and coding agents.",
  });
}
