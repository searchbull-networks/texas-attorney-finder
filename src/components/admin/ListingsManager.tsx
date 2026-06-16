"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Search,
  Download,
  Trash2,
  Edit,
  Eye,
  EyeOff,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Attorney } from "@/types";

interface ListingsManagerProps {
  cities: string[];
  categories: string[];
}

export function ListingsManager({ cities, categories }: ListingsManagerProps) {
  const [attorneys, setAttorneys] = useState<Attorney[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [city, setCity] = useState("");
  const [category, setCategory] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  const fetchListings = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({
      page: String(page),
      perPage: "25",
    });
    if (search) params.set("search", search);
    if (status !== "all") params.set("status", status);
    if (city) params.set("city", city);
    if (category) params.set("category", category);

    const res = await fetch(`/api/admin/attorneys?${params}`);
    const data = await res.json();
    setAttorneys(data.attorneys ?? []);
    setTotal(data.total ?? 0);
    setTotalPages(data.totalPages ?? 1);
    setLoading(false);
  }, [page, search, status, city, category]);

  useEffect(() => {
    void fetchListings();
  }, [fetchListings]);

  function toggleAll(checked: boolean) {
    setSelected(checked ? new Set(attorneys.map((a) => a.id)) : new Set());
  }

  function toggleOne(id: string, checked: boolean) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  async function bulkAction(action: string) {
    if (selected.size === 0) return;
    setActionLoading(true);
    await fetch("/api/admin/attorneys", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: Array.from(selected), action }),
    });
    setSelected(new Set());
    await fetchListings();
    setActionLoading(false);
  }

  async function rowAction(id: string, action: string) {
    setActionLoading(true);
    if (action === "delete") {
      await fetch(`/api/admin/attorneys/${id}`, { method: "DELETE" });
    } else {
      await fetch("/api/admin/attorneys", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: [id], action }),
      });
    }
    await fetchListings();
    setActionLoading(false);
  }

  function exportCsv() {
    const params = new URLSearchParams({ perPage: "10000" });
    if (search) params.set("search", search);
    if (status !== "all") params.set("status", status);
    if (city) params.set("city", city);
    if (category) params.set("category", category);

    void fetch(`/api/admin/attorneys?${params}`)
      .then((r) => r.json())
      .then((data) => {
        const rows = data.attorneys as Attorney[];
        if (!rows.length) return;
        const headers = ["name", "city", "phone", "main_category", "rating", "reviews", "status", "slug"];
        const csv = [
          headers.join(","),
          ...rows.map((r) =>
            headers
              .map((h) => {
                const val =
                  h === "name"
                    ? r.name
                    : h === "city"
                      ? r.city
                      : h === "phone"
                        ? r.phone
                        : h === "main_category"
                          ? r.main_category
                          : h === "rating"
                            ? r.rating
                            : h === "reviews"
                              ? r.reviews
                              : h === "status"
                                ? r.status
                                : r.slug;
                return `"${String(val ?? "").replace(/"/g, '""')}"`;
              })
              .join(","),
          ),
        ].join("\n");
        const blob = new Blob([csv], { type: "text/csv" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "attorneys-export.csv";
        a.click();
      });
  }

  const statusColor = (s: string) => {
    switch (s) {
      case "published":
        return "bg-green-100 text-green-800";
      case "draft":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-wrap gap-3 rounded-xl border bg-white p-4">
        <div className="relative min-w-[200px] flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search name, city, phone…"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="pl-9"
          />
        </div>
        <select
          value={status}
          onChange={(e) => { setStatus(e.target.value); setPage(1); }}
          className="h-8 rounded-lg border px-3 text-sm"
        >
          <option value="all">All Status</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="archived">Archived</option>
        </select>
        <select
          value={city}
          onChange={(e) => { setCity(e.target.value); setPage(1); }}
          className="h-8 rounded-lg border px-3 text-sm"
        >
          <option value="">All Cities</option>
          {cities.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <select
          value={category}
          onChange={(e) => { setCategory(e.target.value); setPage(1); }}
          className="h-8 rounded-lg border px-3 text-sm"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <Button variant="outline" size="sm" onClick={exportCsv}>
          <Download className="size-4" />
          Export CSV
        </Button>
      </div>

      {/* Bulk actions */}
      {selected.size > 0 && (
        <div className="flex items-center gap-2 rounded-lg bg-navy/5 px-4 py-2">
          <span className="text-sm font-medium">{selected.size} selected</span>
          <Button size="sm" variant="outline" disabled={actionLoading} onClick={() => void bulkAction("publish")}>
            Bulk Publish
          </Button>
          <Button size="sm" variant="outline" disabled={actionLoading} onClick={() => void bulkAction("delete")}>
            Bulk Delete
          </Button>
        </div>
      )}

      <p className="text-sm text-muted-foreground">{total.toLocaleString()} listings total</p>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border bg-white">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="size-6 animate-spin text-navy" />
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-10">
                  <Checkbox
                    checked={selected.size === attorneys.length && attorneys.length > 0}
                    onCheckedChange={(c) => toggleAll(!!c)}
                  />
                </TableHead>
                <TableHead>Name</TableHead>
                <TableHead>City</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Rating</TableHead>
                <TableHead>Reviews</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Featured</TableHead>
                <TableHead>Published</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {attorneys.map((attorney) => (
                <TableRow key={attorney.id}>
                  <TableCell>
                    <Checkbox
                      checked={selected.has(attorney.id)}
                      onCheckedChange={(c) => toggleOne(attorney.id, !!c)}
                    />
                  </TableCell>
                  <TableCell className="max-w-[180px] truncate font-medium">
                    {attorney.name}
                  </TableCell>
                  <TableCell>{attorney.city ?? "—"}</TableCell>
                  <TableCell className="max-w-[120px] truncate">{attorney.main_category ?? "—"}</TableCell>
                  <TableCell>{attorney.rating}</TableCell>
                  <TableCell>{attorney.reviews}</TableCell>
                  <TableCell>
                    <Badge className={statusColor(attorney.status)}>{attorney.status}</Badge>
                  </TableCell>
                  <TableCell>{attorney.is_featured ? "★" : "—"}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {attorney.published_at
                      ? new Date(attorney.published_at).toLocaleDateString()
                      : "—"}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button size="icon-xs" variant="ghost" render={<Link href={`/admin/listings/${attorney.id}`} />}>
                        <Edit className="size-3.5" />
                      </Button>
                      <Button
                        size="icon-xs"
                        variant="ghost"
                        disabled={actionLoading}
                        onClick={() =>
                          void rowAction(
                            attorney.id,
                            attorney.status === "published" ? "unpublish" : "publish",
                          )
                        }
                      >
                        {attorney.status === "published" ? (
                          <EyeOff className="size-3.5" />
                        ) : (
                          <Eye className="size-3.5" />
                        )}
                      </Button>
                      <Button
                        size="icon-xs"
                        variant="ghost"
                        disabled={actionLoading}
                        onClick={() => void rowAction(attorney.id, "delete")}
                      >
                        <Trash2 className="size-3.5 text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
          >
            Previous
          </Button>
          <span className="text-sm text-muted-foreground">
            Page {page} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => setPage(page + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
