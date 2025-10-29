import { Suspense } from "react";
import { type SanityDocument } from "next-sanity";
import imageUrlBuilder from "@sanity/image-url";
import type { SanityImageSource } from "@sanity/image-url/lib/types/types";
import { client } from "../../sanity/client";
import { StoriesFilter } from "@/components/stories-filter";

const POSTS_QUERY = `*[
  _type == "post"
  && defined(slug.current)
]|order(publishedAt desc){_id, title, slug, publishedAt, excerpt, image, category, author}`;

const options = { next: { revalidate: 60 } };

const { projectId, dataset } = client.config();
const urlFor = (source: SanityImageSource) =>
  projectId && dataset
    ? imageUrlBuilder({ projectId, dataset }).image(source)
    : null;

export default async function StoriesPage() {
  const posts = await client.fetch<SanityDocument[]>(POSTS_QUERY, {}, options);

  // Process image URLs server-side
  const postsWithImageUrls = posts.map(post => ({
    ...post,
    imageUrl: post.image ? urlFor(post.image)?.width(600).height(400).url() : null
  }));

  return (
    <div className="flex flex-col">
      {/* Page Header */}
      <section className="border-b bg-gradient-to-b from-muted/50 to-background">
        <div className="container mx-auto px-4 py-12 md:py-16">
          <div className="mx-auto max-w-4xl text-center">
            <h1 className="mb-4 text-4xl font-bold tracking-tight sm:text-5xl">
              Latest Stories
            </h1>
            <p className="text-lg text-muted-foreground">
              Browse all stories from Laney College Journalism Club
            </p>
          </div>
        </div>
      </section>

      {/* Stories Grid with Filter */}
      <Suspense fallback={<div className="container mx-auto px-4 py-12 text-center text-muted-foreground">Loading stories...</div>}>
        <StoriesFilter posts={postsWithImageUrls} />
      </Suspense>
    </div>
  );
}
