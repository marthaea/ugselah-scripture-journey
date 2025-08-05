import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Search } from "lucide-react";
import { bibleApi, SearchResult } from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";

export const SearchBar = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeSearch, setActiveSearch] = useState("");

  const { data: searchResults, isLoading, error } = useQuery<SearchResult>({
    queryKey: ['search', activeSearch],
    queryFn: () => bibleApi.searchVerses(activeSearch),
    enabled: activeSearch.length > 2,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim().length > 2) {
      setActiveSearch(searchQuery.trim());
    }
  };

  return (
    <div className="space-y-6">
      <Card className="border-0 shadow-gentle bg-card/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="font-crimson text-primary">Search Verses</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSearch} className="flex gap-2">
            <Input
              placeholder="Type a word or phrase to search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1"
            />
            <Button type="submit" disabled={searchQuery.length < 3}>
              <Search className="h-4 w-4" />
            </Button>
          </form>
        </CardContent>
      </Card>

      {isLoading && activeSearch && (
        <Card className="border-0 shadow-gentle bg-card/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-lg font-crimson text-primary">
              Search Results
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="space-y-2">
                <Skeleton className="h-4 w-1/4" />
                <Skeleton className="h-16 w-full" />
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {error && activeSearch && (
        <Card className="border-0 shadow-gentle bg-card/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-lg font-crimson text-primary">
              Search Results
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground text-center">
              Error searching verses. Please try again.
            </p>
          </CardContent>
        </Card>
      )}

      {searchResults && searchResults.verses && searchResults.verses.length > 0 && (
        <Card className="border-0 shadow-gentle bg-card/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-lg font-crimson text-primary">
              Search Results
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Results found for "{activeSearch}"
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            {searchResults.verses.map((verse, index) => (
              <div
                key={index}
                className="p-4 rounded-lg border border-border/50 hover:bg-accent/10 transition-colors"
              >
                <div className="flex justify-between items-start gap-4">
                  <div className="flex-1">
                    <p className="verse-text mb-2">{verse.text}</p>
                    <cite className="text-sm font-medium text-muted-foreground">
                      {verse.reference}
                    </cite>
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {searchResults && searchResults.verses && searchResults.verses.length === 0 && activeSearch && (
        <Card className="border-0 shadow-gentle bg-card/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-lg font-crimson text-primary">
              Search Results
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground text-center">
              No verses found for "{activeSearch}"
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};