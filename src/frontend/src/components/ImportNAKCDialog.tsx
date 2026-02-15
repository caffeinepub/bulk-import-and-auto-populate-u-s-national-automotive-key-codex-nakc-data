import { useState } from 'react';
import { Upload, FileJson, AlertCircle, CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { useBulkImportCarEntries } from '../hooks/useQueries';
import type { CarEntry } from '../backend';
import type { ImportSummary } from '../types/import';
import { toast } from 'sonner';

interface ImportNAKCDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface ParsedData {
  entries: Array<[string, CarEntry]>;
  recordCount: number;
  sample: Array<{ id: string; make: string; model: string }>;
}

export function ImportNAKCDialog({ open, onOpenChange }: ImportNAKCDialogProps) {
  const [file, setFile] = useState<File | null>(null);
  const [parsedData, setParsedData] = useState<ParsedData | null>(null);
  const [parseError, setParseError] = useState<string | null>(null);
  const [importSummary, setImportSummary] = useState<ImportSummary | null>(null);
  const [step, setStep] = useState<'upload' | 'preview' | 'importing' | 'complete'>('upload');

  const importMutation = useBulkImportCarEntries();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    // Validate file type
    if (!selectedFile.name.endsWith('.json')) {
      setParseError('Please select a valid JSON file');
      return;
    }

    // Validate file size (max 10MB)
    if (selectedFile.size > 10 * 1024 * 1024) {
      setParseError('File size must be less than 10MB');
      return;
    }

    setFile(selectedFile);
    setParseError(null);
    parseFile(selectedFile);
  };

  const parseFile = async (file: File) => {
    try {
      const text = await file.text();
      const data = JSON.parse(text);

      // Validate data structure
      if (!Array.isArray(data)) {
        throw new Error('JSON must contain an array of entries');
      }

      // Convert to [id, CarEntry] format and validate
      const entries: Array<[string, CarEntry]> = [];
      const sample: Array<{ id: string; make: string; model: string }> = [];

      for (let i = 0; i < data.length; i++) {
        const item = data[i];
        
        // Validate required fields
        if (!item.id || typeof item.id !== 'string') {
          throw new Error(`Entry at index ${i} missing valid 'id' field`);
        }
        if (!item.make || typeof item.make !== 'string') {
          throw new Error(`Entry at index ${i} missing valid 'make' field`);
        }
        if (!item.model || typeof item.model !== 'string') {
          throw new Error(`Entry at index ${i} missing valid 'model' field`);
        }
        if (!item.yearRange || typeof item.yearRange.start !== 'number' || typeof item.yearRange.end !== 'number') {
          throw new Error(`Entry at index ${i} missing valid 'yearRange' field`);
        }
        if (!item.specification || !item.specification.blankCode || !item.specification.keyType || !item.specification.brand) {
          throw new Error(`Entry at index ${i} missing valid 'specification' field`);
        }

        const carEntry: CarEntry = {
          make: item.make,
          model: item.model,
          yearRange: {
            start: BigInt(item.yearRange.start),
            end: BigInt(item.yearRange.end),
          },
          specification: {
            blankCode: item.specification.blankCode,
            keyType: item.specification.keyType,
            brand: item.specification.brand,
            transponderId: item.specification.transponderId || '',
            imageGallery: item.specification.imageGallery || [],
            diagramData: item.specification.diagramData || { frontView: [], sideView: [] },
          },
        };

        entries.push([item.id, carEntry]);

        // Collect sample (first 5 entries)
        if (i < 5) {
          sample.push({ id: item.id, make: item.make, model: item.model });
        }
      }

      setParsedData({
        entries,
        recordCount: entries.length,
        sample,
      });
      setStep('preview');
    } catch (error) {
      setParseError(error instanceof Error ? error.message : 'Failed to parse JSON file');
      setParsedData(null);
    }
  };

  const handleImport = async () => {
    if (!parsedData) return;

    setStep('importing');
    try {
      const summary = await importMutation.mutateAsync(parsedData.entries);
      setImportSummary(summary);
      setStep('complete');
      
      const successCount = Number(summary.created) + Number(summary.updated);
      if (successCount > 0) {
        toast.success(`Successfully imported ${successCount} entries`);
      }
      if (Number(summary.failed) > 0) {
        toast.error(`${Number(summary.failed)} entries failed to import`);
      }
    } catch (error) {
      setParseError(error instanceof Error ? error.message : 'Import failed');
      setStep('preview');
      toast.error('Import failed');
    }
  };

  const handleClose = () => {
    setFile(null);
    setParsedData(null);
    setParseError(null);
    setImportSummary(null);
    setStep('upload');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileJson className="h-5 w-5" />
            Import NAKC (USA) Dataset
          </DialogTitle>
          <DialogDescription>
            Upload a JSON file containing car key entries from the U.S. National Automotive Key Codex
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-hidden">
          {step === 'upload' && (
            <div className="space-y-4">
              <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border p-12 text-center">
                <Upload className="h-12 w-12 text-muted-foreground mb-4" />
                <div className="space-y-2">
                  <p className="text-sm font-medium">Choose a JSON file to import</p>
                  <p className="text-xs text-muted-foreground">Maximum file size: 10MB</p>
                </div>
                <input
                  type="file"
                  accept=".json"
                  onChange={handleFileChange}
                  className="mt-4"
                  id="file-upload"
                />
              </div>

              {parseError && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{parseError}</AlertDescription>
                </Alert>
              )}
            </div>
          )}

          {step === 'preview' && parsedData && (
            <div className="space-y-4">
              <Alert>
                <CheckCircle2 className="h-4 w-4" />
                <AlertDescription>
                  File parsed successfully. Found {parsedData.recordCount} entries.
                </AlertDescription>
              </Alert>

              <div>
                <h4 className="text-sm font-semibold mb-2">Preview (first 5 entries):</h4>
                <ScrollArea className="h-[200px] rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>ID</TableHead>
                        <TableHead>Make</TableHead>
                        <TableHead>Model</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {parsedData.sample.map((item, idx) => (
                        <TableRow key={idx}>
                          <TableCell className="font-mono text-xs">{item.id}</TableCell>
                          <TableCell>{item.make}</TableCell>
                          <TableCell>{item.model}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </div>

              {parseError && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{parseError}</AlertDescription>
                </Alert>
              )}
            </div>
          )}

          {step === 'importing' && (
            <div className="space-y-4 py-8">
              <div className="flex flex-col items-center justify-center gap-4">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <p className="text-sm font-medium">Importing entries...</p>
                <Progress value={undefined} className="w-full max-w-xs" />
              </div>
            </div>
          )}

          {step === 'complete' && importSummary && (
            <div className="space-y-4">
              <Alert>
                <CheckCircle2 className="h-4 w-4" />
                <AlertDescription>Import completed successfully!</AlertDescription>
              </Alert>

              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-lg border p-4 text-center">
                  <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                    {Number(importSummary.created)}
                  </div>
                  <div className="text-xs text-muted-foreground">Created</div>
                </div>
                <div className="rounded-lg border p-4 text-center">
                  <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                    {Number(importSummary.updated)}
                  </div>
                  <div className="text-xs text-muted-foreground">Updated</div>
                </div>
                <div className="rounded-lg border p-4 text-center">
                  <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
                    {Number(importSummary.skipped)}
                  </div>
                  <div className="text-xs text-muted-foreground">Skipped</div>
                </div>
                <div className="rounded-lg border p-4 text-center">
                  <div className="text-2xl font-bold text-red-600 dark:text-red-400">
                    {Number(importSummary.failed)}
                  </div>
                  <div className="text-xs text-muted-foreground">Failed</div>
                </div>
              </div>

              {importSummary.failures.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold mb-2 flex items-center gap-2">
                    <XCircle className="h-4 w-4 text-destructive" />
                    Failed Entries ({importSummary.failures.length})
                  </h4>
                  <ScrollArea className="h-[200px] rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>ID</TableHead>
                          <TableHead>Reason</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {importSummary.failures.map((failure, idx) => (
                          <TableRow key={idx}>
                            <TableCell className="font-mono text-xs">{failure.id}</TableCell>
                            <TableCell className="text-xs text-destructive">{failure.reason}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </ScrollArea>
                </div>
              )}
            </div>
          )}
        </div>

        <DialogFooter>
          {step === 'upload' && (
            <Button variant="outline" onClick={handleClose}>
              Cancel
            </Button>
          )}
          {step === 'preview' && (
            <>
              <Button variant="outline" onClick={() => setStep('upload')}>
                Back
              </Button>
              <Button onClick={handleImport} disabled={!parsedData}>
                Confirm Import
              </Button>
            </>
          )}
          {step === 'complete' && (
            <Button onClick={handleClose}>
              Close
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
