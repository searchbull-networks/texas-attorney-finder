"use client";

import Link from "next/link";
import { useCallback, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  FileSpreadsheet,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Progress,
} from "@/components/ui/progress";
import {
  parseAttorneyCsvFile,
  type CsvParseResult,
  type CsvRowError,
} from "@/lib/csv-parser";
import type { AttorneyInsert } from "@/types";
import type { ImportSummary } from "@/app/api/import/route";

/** How many attorneys to send per API request (shows real progress) */
const IMPORT_BATCH_SIZE = 50;

type ImportStep = "upload" | "preview" | "importing" | "done";

/**
 * Interactive CSV import UI for the admin dashboard.
 * Flow: upload → preview first 5 rows → import in batches → show summary
 */
export function CsvImportClient() {
  const inputRef = useRef<HTMLInputElement>(null);

  const [step, setStep] = useState<ImportStep>("upload");
  const [isDragging, setIsDragging] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [parseProgress, setParseProgress] = useState(0);
  const [parseMessage, setParseMessage] = useState("");
  const [parseResult, setParseResult] = useState<CsvParseResult | null>(null);
  const [parseErrors, setParseErrors] = useState<CsvRowError[]>([]);
  const [importProgress, setImportProgress] = useState(0);
  const [importSummary, setImportSummary] = useState<ImportSummary | null>(null);
  const [fatalError, setFatalError] = useState<string | null>(null);
  const [errorsOpen, setErrorsOpen] = useState(false);

  /** Reset everything so the user can import another file */
  const reset = useCallback(() => {
    setStep("upload");
    setFileName(null);
    setParseProgress(0);
    setParseMessage("");
    setParseResult(null);
    setParseErrors([]);
    setImportProgress(0);
    setImportSummary(null);
    setFatalError(null);
    setErrorsOpen(false);
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }, []);

  /** Parse the selected CSV file using papaparse + our cleaner */
  const handleFile = useCallback(async (file: File) => {
    if (!file.name.toLowerCase().endsWith(".csv")) {
      setFatalError("Please upload a .csv file.");
      return;
    }

    setFatalError(null);
    setFileName(file.name);
    setStep("upload");
    setParseProgress(5);
    setParseMessage("Starting…");

    try {
      const result = await parseAttorneyCsvFile(file, (progress) => {
        setParseProgress(progress.percent);
        setParseMessage(progress.message);
      });

      setParseResult(result);
      setParseErrors(result.errors);
      setStep("preview");
    } catch (error) {
      setFatalError(
        error instanceof Error ? error.message : "Failed to parse CSV",
      );
      setStep("upload");
    }
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      setIsDragging(false);
      const file = event.dataTransfer.files?.[0];
      if (file) {
        void handleFile(file);
      }
    },
    [handleFile],
  );

  const onFileInputChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (file) {
        void handleFile(file);
      }
    },
    [handleFile],
  );

  /** Send attorneys to /api/import in batches with a progress bar */
  const runImport = useCallback(async () => {
    if (!parseResult || parseResult.attorneys.length === 0) {
      setFatalError("No valid rows to import.");
      return;
    }

    setStep("importing");
    setImportProgress(0);
    setFatalError(null);

    const attorneys = parseResult.attorneys;
    const total = attorneys.length;

    const aggregated: ImportSummary = {
      total,
      imported: 0,
      skipped: 0,
      errors: [],
      citiesUpdated: 0,
      categoriesUpdated: 0,
      finalized: false,
    };

    try {
      for (let i = 0; i < total; i += IMPORT_BATCH_SIZE) {
        const batch = attorneys.slice(i, i + IMPORT_BATCH_SIZE);
        const isLastBatch = i + IMPORT_BATCH_SIZE >= total;

        const response = await fetch("/api/import", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            attorneys: batch,
            finalize: isLastBatch,
          }),
        });

        const payload = (await response.json()) as ImportSummary & {
          error?: string;
        };

        if (!response.ok) {
          throw new Error(payload.error ?? "Import request failed");
        }

        aggregated.imported += payload.imported;
        aggregated.skipped += payload.skipped;
        aggregated.errors.push(...payload.errors);

        if (isLastBatch) {
          aggregated.citiesUpdated = payload.citiesUpdated;
          aggregated.categoriesUpdated = payload.categoriesUpdated;
          aggregated.finalized = payload.finalized;
        }

        setImportProgress(Math.round(((i + batch.length) / total) * 100));
      }

      setImportSummary(aggregated);
      setErrorsOpen(aggregated.errors.length > 0);
      setStep("done");
    } catch (error) {
      setFatalError(
        error instanceof Error ? error.message : "Import failed unexpectedly",
      );
      setStep("preview");
    }
  }, [parseResult]);

  const previewRows = parseResult?.attorneys.slice(0, 5) ?? [];
  const allErrors = [
    ...parseErrors.map((error) => ({
      place_id: error.place_id,
      name: error.name,
      message: `Row ${error.row}: ${error.message}`,
    })),
    ...(importSummary?.errors ?? []),
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Import Listings</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Upload a CSV export to create or update attorney listings. New rows
          are saved as <Badge variant="secondary">draft</Badge> until you publish
          them.
        </p>
      </div>

      {fatalError && (
        <Alert variant="destructive">
          <AlertCircle className="size-4" />
          <AlertTitle>Something went wrong</AlertTitle>
          <AlertDescription>{fatalError}</AlertDescription>
        </Alert>
      )}

      {/* --- Step 1: Upload --- */}
      {(step === "upload" || (step === "preview" && !parseResult)) && (
        <Card>
          <CardHeader>
            <CardTitle>Upload CSV</CardTitle>
            <CardDescription>
              Drag and drop your file here, or click to browse. Required columns
              match your attorney export (place_id, name, address, etc.).
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div
              role="button"
              tabIndex={0}
              onDragOver={(event) => {
                event.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={onDrop}
              onClick={() => inputRef.current?.click()}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  inputRef.current?.click();
                }
              }}
              className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-10 transition-colors ${
                isDragging
                  ? "border-primary bg-primary/5"
                  : "border-muted-foreground/30 hover:border-primary/50 hover:bg-muted/40"
              }`}
            >
              <Upload className="mb-3 size-10 text-muted-foreground" />
              <p className="font-medium">Drop your CSV here</p>
              <p className="mt-1 text-sm text-muted-foreground">
                or click to select a file
              </p>
              <input
                ref={inputRef}
                type="file"
                accept=".csv,text/csv"
                className="hidden"
                onChange={onFileInputChange}
              />
            </div>

            {parseMessage && (
              <div className="mt-4 space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">Parsing file</span>
                  <span className="text-muted-foreground tabular-nums">
                    {parseProgress}%
                  </span>
                </div>
                <Progress value={parseProgress} />
                <p className="text-sm text-muted-foreground">{parseMessage}</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* --- Step 2: Preview --- */}
      {step === "preview" && parseResult && (
        <>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileSpreadsheet className="size-5" />
                Preview
              </CardTitle>
              <CardDescription>
                {fileName} — {parseResult.parsedCount} rows ready,{" "}
                {parseResult.errorCount} row errors
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <PreviewTable rows={previewRows} />

              {parseErrors.length > 0 && (
                <Collapsible open={errorsOpen} onOpenChange={setErrorsOpen}>
                  <CollapsibleTrigger className="inline-flex h-8 w-full items-center justify-between rounded-lg border border-border bg-background px-2.5 text-sm font-medium hover:bg-muted">
                    View {parseErrors.length} parse error
                    {parseErrors.length === 1 ? "" : "s"}
                    <ChevronDown className="size-4" />
                  </CollapsibleTrigger>
                  <CollapsibleContent className="mt-3 space-y-2 rounded-lg border p-4">
                    {parseErrors.map((error) => (
                      <p
                        key={`parse-${error.row}-${error.message}`}
                        className="text-sm text-destructive"
                      >
                        Row {error.row}: {error.message}
                        {error.name ? ` (${error.name})` : ""}
                      </p>
                    ))}
                  </CollapsibleContent>
                </Collapsible>
              )}

              <div className="flex flex-wrap gap-3">
                <Button onClick={() => void runImport()} disabled={parseResult.parsedCount === 0}>
                  Import {parseResult.parsedCount} listings
                </Button>
                <Button variant="outline" onClick={reset}>
                  Choose a different file
                </Button>
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {/* --- Step 3: Importing --- */}
      {step === "importing" && (
        <Card>
          <CardHeader>
            <CardTitle>Importing…</CardTitle>
            <CardDescription>
              Saving attorneys to Supabase. Please keep this tab open.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-2 flex items-center justify-between text-sm">
              <span className="font-medium">Upload progress</span>
              <span className="text-muted-foreground tabular-nums">
                {importProgress}%
              </span>
            </div>
            <Progress value={importProgress} />
          </CardContent>
        </Card>
      )}

      {/* --- Step 4: Done --- */}
      {step === "done" && importSummary && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-700 dark:text-green-400">
              <CheckCircle2 className="size-5" />
              Import complete
            </CardTitle>
            <CardDescription>
              Your CSV has been processed and saved to the database.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <SummaryStat label="Total sent" value={importSummary.total} />
              <SummaryStat label="Imported" value={importSummary.imported} />
              <SummaryStat label="Skipped" value={importSummary.skipped} />
              <SummaryStat label="Errors" value={importSummary.errors.length} />
            </div>

            <div className="rounded-lg border bg-muted/30 p-4 text-sm">
              <p>
                Cities synced:{" "}
                <strong>{importSummary.citiesUpdated}</strong>
              </p>
              <p>
                Categories synced:{" "}
                <strong>{importSummary.categoriesUpdated}</strong>
              </p>
            </div>

            {allErrors.length > 0 && (
              <Collapsible open={errorsOpen} onOpenChange={setErrorsOpen}>
                <CollapsibleTrigger className="inline-flex h-8 w-full items-center justify-between rounded-lg border border-border bg-background px-2.5 text-sm font-medium hover:bg-muted">
                  View {allErrors.length} error detail
                  {allErrors.length === 1 ? "" : "s"}
                  <ChevronDown className="size-4" />
                </CollapsibleTrigger>
                <CollapsibleContent className="mt-3 max-h-64 space-y-2 overflow-y-auto rounded-lg border p-4">
                  {allErrors.map((error, index) => (
                    <p key={`err-${index}-${error.message}`} className="text-sm">
                      {error.name ? `${error.name}: ` : ""}
                      {error.message}
                    </p>
                  ))}
                </CollapsibleContent>
              </Collapsible>
            )}

            <div className="flex flex-wrap gap-3">
              <Button render={<Link href="/admin/listings" />}>
                Go to Listings
              </Button>
              <Button variant="outline" onClick={reset}>
                Import another file
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

/** Small stat box on the success screen */
function SummaryStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border p-4">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="text-2xl font-semibold tabular-nums">{value}</p>
    </div>
  );
}

/** Preview table showing the first 5 cleaned rows */
function PreviewTable({ rows }: { rows: AttorneyInsert[] }) {
  if (rows.length === 0) {
    return (
      <Alert>
        <AlertCircle className="size-4" />
        <AlertTitle>No valid rows</AlertTitle>
        <AlertDescription>
          Every row in this file failed validation. Check the error list above.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>City</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Rating</TableHead>
            <TableHead>Slug</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.place_id ?? row.slug}>
              <TableCell className="font-medium">{row.name}</TableCell>
              <TableCell>{row.city ?? "—"}</TableCell>
              <TableCell>{row.main_category ?? "—"}</TableCell>
              <TableCell>{row.rating}</TableCell>
              <TableCell className="max-w-[180px] truncate text-muted-foreground">
                {row.slug}
              </TableCell>
              <TableCell>
                <Badge variant="secondary">{row.status}</Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
