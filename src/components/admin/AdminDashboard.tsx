"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  CheckCircle,
  FileEdit,
  MapPin,
  Scale,
  Star,
  Upload,
  ExternalLink,
  Map,
} from "lucide-react";
import { StatsCard } from "@/components/admin/StatsCard";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

interface DashboardStats {
  totalListings: number;
  published: number;
  draft: number;
  featured: number;
  totalCities: number;
  totalCategories: number;
  recentImports: {
    id: string;
    name: string;
    city: string | null;
    status: string;
    created_at: string;
  }[];
}

export function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);

  useEffect(() => {
    void fetch("/api/admin/stats")
      .then((r) => r.json())
      .then(setStats);
  }, []);

  if (!stats) {
    return <div className="py-12 text-center text-muted-foreground">Loading dashboard…</div>;
  }

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatsCard label="Total Listings" value={stats.totalListings} icon={Users} />
        <StatsCard label="Published" value={stats.published} icon={CheckCircle} />
        <StatsCard label="Draft" value={stats.draft} icon={FileEdit} />
        <StatsCard label="Cities" value={stats.totalCities} icon={MapPin} />
        <StatsCard label="Categories" value={stats.totalCategories} icon={Scale} />
        <StatsCard label="Featured" value={stats.featured} icon={Star} />
      </div>

      <div className="flex flex-wrap gap-3">
        <Button className="bg-navy text-white hover:bg-navy-light" render={<Link href="/admin/listings/import" />}>
          <Upload className="size-4" />
          Import CSV
        </Button>
        <Button variant="outline" render={<a href="/" target="_blank" rel="noopener noreferrer" />}>
          <ExternalLink className="size-4" />
          View Site
        </Button>
        <Button variant="outline" render={<Link href="/admin/sitemap" />}>
          <Map className="size-4" />
          Generate Sitemap
        </Button>
      </div>

      <div className="rounded-xl border bg-white">
        <div className="border-b px-5 py-4">
          <h2 className="font-heading font-semibold text-navy">Recent Imports</h2>
          <p className="text-sm text-muted-foreground">Last 10 listings added</p>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>City</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Added</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {stats.recentImports.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center text-muted-foreground">
                  No listings yet — import a CSV to get started.
                </TableCell>
              </TableRow>
            ) : (
              stats.recentImports.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="font-medium">{row.name}</TableCell>
                  <TableCell>{row.city ?? "—"}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">{row.status}</Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {new Date(row.created_at).toLocaleDateString()}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
