"use client";
import Masthead from "@/components/Masthead";
import React, { useState, useEffect } from "react";
import { ChevronDown } from "lucide-react";
import Loading from "@/components/loading";
import { Resource } from "@/models/Resource";
import ResourceCard from "@/components/ResourceCard";

interface ResourcesResponse {
  success: boolean;
  data: Resource[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalResources: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
  categories: string[];
}

const ResourcesPage: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [hasLoadedOnce, setHasLoadedOnce] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [error, setError] = useState<string>("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  const [closedCategories, setClosedCategories] = useState<Set<string>>(
    new Set()
  );
  const [resourcesByCategory, setResourcesByCategory] = useState<
    Record<string, Resource[]>
  >({});

  const fetchResources = async (term: string) => {
    if (hasLoadedOnce) {
      setIsSearching(true);
    } else {
      setLoading(true);
    }
    setError("");
    try {
      const params = new URLSearchParams();
      if (term.trim()) {
        params.append("search", term.trim());
      }
      const response = await fetch(`/api/resources?${params}`);
      if (!response.ok) {
        throw new Error("Failed to fetch resources");
      }
      const data: ResourcesResponse = await response.json();
      if (data.success) {
        const grouped = data.data.reduce(
          (acc: Record<string, Resource[]>, resource) => {
            const category = resource.category || "Uncategorized";
            if (!acc[category]) {
              acc[category] = [];
            }
            acc[category].push(resource);
            return acc;
          },
          {}
        );
        setResourcesByCategory(grouped);
      } else {
        setError("Failed to load resources");
      }
    } catch (err) {
      console.error("Error fetching resources:", err);
      setError("Failed to load resources. Please try again.");
    } finally {
      if (hasLoadedOnce) {
        setIsSearching(false);
      } else {
        setLoading(false);
        setHasLoadedOnce(true);
      }
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 700);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    fetchResources(debouncedSearchTerm);
  }, [debouncedSearchTerm]);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const toggleCategory = (category: string) => {
    setClosedCategories((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(category)) {
        newSet.delete(category);
      } else {
        newSet.add(category);
      }
      return newSet;
    });
  };

  const filteredCategories = Object.keys(resourcesByCategory).filter(
    (category) => {
      if (!searchTerm) return true;
      const categoryResources = resourcesByCategory[category];
      return categoryResources.some(
        (resource) =>
          resource.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          resource.description
            ?.toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          category.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
  );

  if (loading) return <Loading />;

  return (
    <>
    <Masthead cat>
      <h1 className="title">Resources</h1>
      <p className="mt-3 text-lg text-gray-600 dark:text-gray-300">Tools, writeups and reading we recommend, by topic.</p>

      <input
        type="search"
        aria-label="Search resources"
        placeholder="Search resources"
        value={searchTerm}
        onChange={handleSearch}
        className="field mt-6 max-w-xl"
      />
      <p role="status" className="mt-2 min-h-5 text-sm text-gray-600 dark:text-gray-300">
        {isSearching && "Searching"}
      </p>
    </Masthead>
    <div className="wrap py-12 lg:py-16">
      {error ? (
        <p role="alert" className="mt-4">
          The resources didn&apos;t load. Refresh the page to try again.
        </p>
      ) : filteredCategories.length > 0 ? (
        <div className="mt-4 space-y-3">
          {filteredCategories.map((category) => {
            const categoryResources = resourcesByCategory[category].filter(
              (resource) =>
                !searchTerm ||
                resource.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                resource.description?.toLowerCase().includes(searchTerm.toLowerCase())
            );
            if (categoryResources.length === 0) return null;
            // A search opens every group that has a match
            const isExpanded = searchTerm !== "" || !closedCategories.has(category);
            return (
              <section key={category} className="panel">
                <h2>
                  <button
                    onClick={() => toggleCategory(category)}
                    className="flex min-h-14 w-full items-center gap-3 rounded-lg px-5 py-3 text-left text-lg font-semibold transition-colors hover:bg-gray-200 dark:hover:bg-gray-800"
                    aria-expanded={isExpanded}
                  >
                    <ChevronDown className={`h-5 w-5 shrink-0 transition-transform ${isExpanded ? "" : "-rotate-90"}`} aria-hidden="true" />
                    <span className="flex-1">{category}</span>
                    <span className="font-normal tabular-nums text-gray-600 dark:text-gray-300">{categoryResources.length}</span>
                  </button>
                </h2>
                {isExpanded && (
                  <ul className="grid gap-x-10 gap-y-6 px-5 pb-6 pt-2 md:grid-cols-2">
                    {categoryResources.map((resource) => (
                      <ResourceCard key={resource._id} resource={resource} />
                    ))}
                  </ul>
                )}
              </section>
            );
          })}
        </div>
      ) : searchTerm ? (
        <div className="mt-4">
          <p>Nothing matches &ldquo;{searchTerm}&rdquo;.</p>
          <button onClick={() => setSearchTerm("")} className="btn-quiet mt-4">
            Clear the search
          </button>
        </div>
      ) : (
        <p className="mt-4">No resources have been added yet.</p>
      )}
    </div>
    </>
  );
};

export default ResourcesPage;
