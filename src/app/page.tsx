import Link from "next/link";
import { type SanityDocument } from "next-sanity";
import imageUrlBuilder from "@sanity/image-url";
import type { SanityImageSource } from "@sanity/image-url/lib/types/types";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Calendar, ArrowRight, TrendingUp } from "lucide-react";

import { client } from "../sanity/client";

const POSTS_QUERY = `*[
  _type == "post"
  && defined(slug.current)
]|order(publishedAt desc)[0...12]{_id, title, slug, publishedAt, excerpt, image, author}`;

const options = { next: { revalidate: 60 } };

const { projectId, dataset } = client.config();
const urlFor = (source: SanityImageSource) =>
  projectId && dataset
    ? imageUrlBuilder({ projectId, dataset }).image(source)
    : null;

export default async function IndexPage() {
  const posts = await client.fetch<SanityDocument[]>(POSTS_QUERY, {}, options);
  const featuredPost = posts[0];
  const latestPosts = posts.slice(1, 7);
  const morePosts = posts.slice(7);

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="border-b bg-gradient-to-b from-muted/50 to-background">
        <div className="container mx-auto px-4 py-16 md:py-24">
          <div className="mx-auto max-w-4xl text-center">
            <Badge className="mb-4" variant="secondary">
              <TrendingUp className="mr-1 h-3 w-3" />
              Student Journalism
            </Badge>
            <h1 className="mb-6 text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
              Stories That Matter to Our Community
            </h1>
            <p className="mb-8 text-lg text-muted-foreground md:text-xl">
              Amplifying student voices and covering the issues that impact Laney College and beyond.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Button size="lg" asChild>
                <Link href="/stories">
                  Read Latest Stories
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="#about">Learn More</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Article */}
      {featuredPost && (
        <section className="border-b bg-muted/20">
          <div className="container mx-auto px-4 py-12">
            <div className="mb-6 flex items-center gap-2">
              <Badge>Featured Story</Badge>
              <span className="text-sm text-muted-foreground">Editor's Pick</span>
            </div>
            <Link href={`/${featuredPost.slug.current}`}>
              <Card className="overflow-hidden transition-shadow hover:shadow-lg">
                <div className="grid md:grid-cols-2">
                  {featuredPost.image && (
                    <div className="aspect-video overflow-hidden md:aspect-auto">
                      <img
                        src={urlFor(featuredPost.image)?.width(800).height(600).url() || ""}
                        alt={featuredPost.title}
                        className="h-full w-full object-cover transition-transform hover:scale-105"
                      />
                    </div>
                  )}
                  <div className="flex flex-col justify-center px-6 py-6">
                    <CardHeader className="p-0 pt-0">
                      <CardTitle className="mb-2 text-3xl">{featuredPost.title}</CardTitle>
                      {featuredPost.excerpt && (
                        <CardDescription className="text-base">
                          {featuredPost.excerpt}
                        </CardDescription>
                      )}
                    </CardHeader>
                    <CardFooter className="mt-4 p-0 pb-0">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Calendar className="h-4 w-4" />
                        {new Date(featuredPost.publishedAt).toLocaleDateString("en-US", {
                          month: "long",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </div>
                    </CardFooter>
                  </div>
                </div>
              </Card>
            </Link>
          </div>
        </section>
      )}

      {/* Latest Stories */}
      <section id="latest" className="bg-background">
        <div className="container mx-auto px-4 py-12">
          <div className="mb-8 flex items-center justify-between">
            <h2 className="text-3xl font-bold">Latest Stories</h2>
            <Button variant="ghost" asChild>
              <Link href="/stories">
                View All
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {latestPosts.map((post) => (
              <Link key={post._id} href={`/${post.slug.current}`}>
                <Card className="h-full overflow-hidden transition-shadow hover:shadow-md">
                  {post.image && (
                    <div className="aspect-video overflow-hidden">
                      <img
                        src={urlFor(post.image)?.width(600).height(400).url() || ""}
                        alt={post.title}
                        className="h-full w-full object-cover transition-transform hover:scale-105"
                      />
                    </div>
                  )}
                  <CardHeader>
                    <CardTitle className="line-clamp-2">{post.title}</CardTitle>
                    {post.excerpt && (
                      <CardDescription className="line-clamp-2">
                        {post.excerpt}
                      </CardDescription>
                    )}
                  </CardHeader>
                  <CardFooter>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      {new Date(post.publishedAt).toLocaleDateString()}
                    </div>
                  </CardFooter>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* More Stories */}
      {morePosts.length > 0 && (
        <section className="border-t bg-muted/20">
          <div className="container mx-auto px-4 py-12">
            <h2 className="mb-8 text-2xl font-bold">More Stories</h2>
            <div className="grid gap-4">
              {morePosts.map((post) => (
                <Link key={post._id} href={`/${post.slug.current}`}>
                  <Card className="overflow-hidden transition-shadow hover:shadow-md">
                    <div className="grid md:grid-cols-[200px_1fr]">
                      {post.image && (
                        <div className="aspect-video overflow-hidden md:aspect-auto">
                          <img
                            src={urlFor(post.image)?.width(400).height(300).url() || ""}
                            alt={post.title}
                            className="h-full w-full object-cover transition-transform hover:scale-105"
                          />
                        </div>
                      )}
                      <div className="flex flex-col justify-center px-6 py-4">
                        <CardTitle className="mb-1 text-xl">{post.title}</CardTitle>
                        {post.excerpt && (
                          <CardDescription className="mb-2 line-clamp-2">
                            {post.excerpt}
                          </CardDescription>
                        )}
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Calendar className="h-3 w-3" />
                          {new Date(post.publishedAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* About Section */}
      <section id="about" className="border-t bg-background">
        <div className="container mx-auto px-4 py-16">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="mb-4 text-3xl font-bold">About the Laney Student Publishing House</h2>
            <Separator className="mx-auto mb-6 w-24" />
            <p className="mb-6 text-lg text-muted-foreground">
              We are dedicated Laney students committed to making a positive change
              in our community by promoting reading and fostering cultural awareness
              across diverse cultures and ethnicities of the World. Through investigative
              reporting, feature writing, and multimedia storytelling, we strive to inform,
              engage, and inspire action.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Button size="lg" variant="outline" asChild>
                <Link href="mailto:casalaneyedu@gmail.com">Get In Touch</Link>
              </Button>
              <Button size="lg" asChild>
                <Link href="https://forms.gle/vBMb3xSc8HcrnJe98">Become Publisher</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}