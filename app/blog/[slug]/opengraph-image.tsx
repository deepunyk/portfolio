import { getAllPostsMeta, getPostBySlug } from "@/lib/blog";
import { ogImage, ogSize } from "@/lib/og";

export const alt = "Blog post by Deepak Nayak";
export const size = ogSize;
export const contentType = "image/png";

export function generateStaticParams() {
  return getAllPostsMeta()
    .filter((post) => !post.externalUrl)
    .map((post) => ({ slug: post.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  return ogImage({
    title: post?.title ?? "Writing",
    subtitle: post?.description ?? "",
  });
}
