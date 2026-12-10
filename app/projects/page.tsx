import { TextPage, textPageMetadata } from "@/components/text-page";

export const metadata = textPageMetadata("projects");

export default function Page() {
  return <TextPage slug="projects" />;
}
