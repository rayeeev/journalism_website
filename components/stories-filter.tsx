"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { type SanityDocument } from "next-sanity";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Calendar, ChevronDown } from "lucide-react";

// Mapping between Sanity values and display names
const CATEGORY_MAP: Record<string, string> = {
  'campus_news': 'Campus News',
  'student_stories': 'Student Stories',
  'short_stories': 'Short Stories',
  'sports': 'Sports',
  'arts_culture': 'Arts & Culture'
};

const categories = [
  { value: 'all', label: 'All' },
  { value: 'campus_news', label: 'Campus News' },
  { value: 'student_stories', label: 'Student Stories' },
  { value: 'short_stories', label: 'Short Stories' },
  { value: 'sports', label: 'Sports' },
  { value: 'arts_culture', label: 'Arts & Culture' }
];

interface PostWithImageUrl extends SanityDocument {
  imageUrl?: string | null;
}

interface StoriesFilterProps {
  posts: PostWithImageUrl[];
}

export function StoriesFilter({ posts }: StoriesFilterProps) {
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get('category');
  const searchParam = searchParams.get('search');

  const [selectedCategory, setSelectedCategory] = useState("all");

  // Update selected category when URL params change
  useEffect(() => {
    if (categoryParam && categories.some(c => c.value === categoryParam)) {
      setSelectedCategory(categoryParam);
    }
  }, [categoryParam]);

  // Filter posts by category and search query
  let filteredPosts = selectedCategory === "all"
    ? posts
    : posts.filter(post => post.category === selectedCategory);

  // Apply search filter if search query exists
  if (searchParam) {
    const searchLower = searchParam.toLowerCase();
    filteredPosts = filteredPosts.filter(post =>
      post.title?.toLowerCase().includes(searchLower) ||
      post.excerpt?.toLowerCase().includes(searchLower)
    );
  }

  return (
    <>
      {/* Category Filter */}
      <section className="border-b bg-background">
        <div className="container mx-auto px-4 py-6">
          {/* Desktop View - Buttons */}
          <div className="hidden md:flex flex-wrap justify-center gap-2 min-h-[2.5rem]">
            {categories.map((category) => (
              <Button
                key={category.value}
                variant={selectedCategory === category.value ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(category.value)}
                className="whitespace-nowrap"
              >
                {category.label}
              </Button>
            ))}
          </div>

          {/* Mobile View - Dropdown Menu */}
          <div className="md:hidden flex justify-center">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="w-full max-w-xs">
                  {categories.find(c => c.value === selectedCategory)?.label}
                  <ChevronDown className="ml-2 h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56">
                {categories.map((category) => (
                  <DropdownMenuItem
                    key={category.value}
                    onClick={() => setSelectedCategory(category.value)}
                  >
                    {category.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </section>

      {/* Stories Grid */}
      <section className="bg-background">
        <div className="container mx-auto px-4 py-12">
          {searchParam && (
            <div className="mb-6 text-center">
              <p className="text-muted-foreground">
                Search results for: <span className="font-semibold text-foreground">{searchParam}</span>
              </p>
            </div>
          )}
          {filteredPosts.length === 0 ? (
            <div className="text-center text-muted-foreground">
              {searchParam ? "No stories found matching your search." : "No stories found in this category."}
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredPosts.map((post) => (
                <Link key={post._id} href={`/${post.slug.current}`}>
                  <Card className="h-full overflow-hidden transition-shadow hover:shadow-md">
                    {post.imageUrl && (
                      <div className="aspect-video overflow-hidden">
                        <img
                          src={post.imageUrl}
                          alt={post.title}
                          className="h-full w-full object-cover transition-transform hover:scale-105"
                        />
                      </div>
                    )}
                    <CardHeader>
                      {post.category && (
                        <Badge variant="secondary" className="mb-2 w-fit">
                          {CATEGORY_MAP[post.category] || post.category}
                        </Badge>
                      )}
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
          )}
        </div>
      </section>
    </>
  );
}
