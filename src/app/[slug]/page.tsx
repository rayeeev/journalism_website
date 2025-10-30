import { PortableText, type SanityDocument } from "next-sanity";
import imageUrlBuilder from "@sanity/image-url";
import type { SanityImageSource } from "@sanity/image-url/lib/types/types";
import { client } from "../../sanity/client";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, ArrowRight, Calendar, Clock, User } from "lucide-react";
import { ShareButton } from "@/components/ui/ShareButton";

// Mapping between Sanity values and display names
const CATEGORY_MAP: Record<string, string> = {
  'campus_news': 'Campus News',
  'student_stories': 'Student Stories',
  'short_stories': 'Short Stories',
  'sports': 'Sports',
  'arts_culture': 'Arts & Culture'
};

const POST_QUERY = `*[_type == "post" && slug.current == $slug][0]{
  ...,
  author->{name, bio, image}
}`;

const RELATED_POSTS_QUERY = `*[
  _type == "post"
  && slug.current != $slug
  && defined(slug.current)
  && publishedAt < $publishedAt
]|order(publishedAt desc)[0...3]{_id, title, slug, publishedAt, excerpt, image}`;

const NEWEST_POSTS_QUERY = `*[
  _type == "post"
  && slug.current != $slug
  && defined(slug.current)
]|order(publishedAt desc)[0...3]{_id, title, slug, publishedAt, excerpt, image}`;

const { projectId, dataset } = client.config();
const urlFor = (source: SanityImageSource) =>
  projectId && dataset
    ? imageUrlBuilder({ projectId, dataset }).image(source)
    : null;

const options = { next: { revalidate: 30 } };

export default async function PostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const resolvedParams = await params;
  const post = await client.fetch<SanityDocument>(POST_QUERY, resolvedParams, options);
  const postImageUrl = post.image
    ? urlFor(post.image)?.width(1200).height(675).url()
    : null;

  const authorImageUrl = post.author?.image
    ? urlFor(post.author.image)?.width(100).height(100).url()
    : null;

  // Fetch related posts (3 older posts)
  let relatedPosts = await client.fetch<SanityDocument[]>(
    RELATED_POSTS_QUERY,
    { slug: resolvedParams.slug, publishedAt: post.publishedAt },
    options
  );

  // If no older posts, fetch newest posts instead
  if (relatedPosts.length === 0) {
    relatedPosts = await client.fetch<SanityDocument[]>(
      NEWEST_POSTS_QUERY,
      { slug: resolvedParams.slug },
      options
    );
  }

  // Estimate reading time (rough calculation: 200 words per minute)
  const wordCount = Array.isArray(post.body)
    ? post.body.reduce((count: number, block: any) => {
        if (block._type === 'block' && block.children) {
          return count + block.children.reduce((c: number, child: any) =>
            c + (child.text?.split(' ').length || 0), 0);
        }
        return count;
      }, 0)
    : 0;
  const readingTime = Math.ceil(wordCount / 200);

  return (
    <article className="flex flex-col">
      {/* Back Button */}
      <div className="border-b bg-background">
        <div className="container mx-auto max-w-4xl px-4 py-4">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Stories
            </Link>
          </Button>
        </div>
      </div>

      {/* Article Header */}
      <header className="border-b bg-background">
        <div className="container mx-auto max-w-4xl px-4 py-8 md:py-12">
          <div className="space-y-6">
            <div className="space-y-4">
              {post.category && (
                <div className="flex flex-wrap gap-2">
                  <Badge>{CATEGORY_MAP[post.category] || post.category}</Badge>
                </div>
              )}
              <h1 className="text-4xl font-bold tracking-tight md:text-5xl lg:text-6xl">
                {post.title}
              </h1>
              {post.excerpt && (
                <p className="text-xl text-muted-foreground">
                  {post.excerpt}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <Avatar className="h-12 w-12">
                  {authorImageUrl && <AvatarImage src={authorImageUrl} alt={post.author?.name || "Author"} />}
                  <AvatarFallback>
                    <User className="h-6 w-6" />
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold">
                    {post.author?.name || "Laney College Journalism Club"}
                  </p>
                  <div className="flex items-center gap-3 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {new Date(post.publishedAt).toLocaleDateString("en-US", {
                        month: "long",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {readingTime} min read
                    </span>
                  </div>
                </div>
              </div>

              <ShareButton title={post.title} excerpt={post.excerpt} />
            </div>
          </div>
        </div>
      </header>

      {/* Featured Image */}
      {postImageUrl && (
        <div className="border-b bg-muted/20">
          <div className="container mx-auto max-w-5xl px-4 py-8">
            <div className="overflow-hidden rounded-xl">
              <img
                src={postImageUrl}
                alt={post.title}
                className="aspect-video w-full object-cover"
              />
            </div>
          </div>
        </div>
      )}

      {/* Article Content */}
      <div className="bg-background">
        <div className="container mx-auto max-w-3xl px-4 py-12">
          <div className="prose prose-stone dark:prose-invert max-w-none prose-headings:font-bold prose-h2:text-3xl prose-h3:text-2xl prose-p:text-lg prose-p:leading-relaxed prose-a:text-primary prose-a:no-underline hover:prose-a:underline prose-img:rounded-xl prose-img:shadow-md">
            {Array.isArray(post.body) && <PortableText value={post.body} />}
          </div>

          <Separator className="my-12" />

          {/* Author Bio */}
          {post.author && (
            <div className="flex items-start gap-4 rounded-lg border bg-muted/30 p-6">
              <Avatar className="h-16 w-16">
                {authorImageUrl && <AvatarImage src={authorImageUrl} alt={post.author.name} />}
                <AvatarFallback>
                  <User className="h-8 w-8" />
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-semibold">Written by {post.author.name}</p>
                <p className="text-sm text-muted-foreground">
                  {post.author.bio || "Peralta College student journalist"}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Related Articles Section */}
      <div className="border-t bg-muted/20">
        <div className="container mx-auto max-w-4xl px-4 py-12">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-2xl font-bold">More Stories</h2>
            <Button variant="outline" size="sm" asChild>
              <Link href="/stories">
                View All Stories
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
          {relatedPosts.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-3">
              {relatedPosts.map((relatedPost) => (
                <Link key={relatedPost._id} href={`/${relatedPost.slug.current}`}>
                  <Card className="h-full overflow-hidden transition-shadow hover:shadow-md">
                    {relatedPost.image && (
                      <div className="aspect-video overflow-hidden">
                        <img
                          src={urlFor(relatedPost.image)?.width(400).height(300).url() || ""}
                          alt={relatedPost.title}
                          className="h-full w-full object-cover transition-transform hover:scale-105"
                        />
                      </div>
                    )}
                    <CardHeader>
                      <CardTitle className="line-clamp-2 text-lg">{relatedPost.title}</CardTitle>
                      {relatedPost.excerpt && (
                        <CardDescription className="line-clamp-2">
                          {relatedPost.excerpt}
                        </CardDescription>
                      )}
                    </CardHeader>
                    <CardFooter>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Calendar className="h-3 w-3" />
                        {new Date(relatedPost.publishedAt).toLocaleDateString()}
                      </div>
                    </CardFooter>
                  </Card>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center text-muted-foreground">
              <p className="mb-4">No more stories available at this time.</p>
              <Button variant="outline" asChild>
                <Link href="/stories">
                  Browse All Stories
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}