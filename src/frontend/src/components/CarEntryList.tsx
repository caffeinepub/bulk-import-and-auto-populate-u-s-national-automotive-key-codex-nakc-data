import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertCircle, Database, Upload } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import type { CarEntry } from '../backend';
import {
  useAllCarEntries,
  useSearchCars,
  useFilterByKeyType,
  useFilterByBrand,
} from '../hooks/useQueries';
import { useSearchStore } from '../lib/searchStore';
import { formatKeyType, formatKeyBrand } from '../lib/formatters';

interface CarEntryListProps {
  onSelectEntry: (entry: CarEntry) => void;
  onImportClick?: () => void;
}

export function CarEntryList({ onSelectEntry, onImportClick }: CarEntryListProps) {
  const { searchTerm, keyType, brand } = useSearchStore();
  const [displayedEntries, setDisplayedEntries] = useState<CarEntry[]>([]);

  const allEntriesQuery = useAllCarEntries();
  const searchQuery = useSearchCars(searchTerm);
  const keyTypeQuery = useFilterByKeyType(keyType);
  const brandQuery = useFilterByBrand(brand);

  useEffect(() => {
    let entries: CarEntry[] = [];

    if (searchTerm) {
      entries = searchQuery.data || [];
    } else if (keyType) {
      entries = keyTypeQuery.data || [];
    } else if (brand) {
      entries = brandQuery.data || [];
    } else {
      entries = allEntriesQuery.data || [];
    }

    // Apply additional filters if multiple are active
    if (entries.length > 0) {
      if (keyType && !searchTerm) {
        entries = entries.filter((e) => e.specification.keyType === keyType);
      }
      if (brand && !searchTerm) {
        entries = entries.filter((e) => e.specification.brand === brand);
      }
    }

    setDisplayedEntries(entries);
  }, [
    searchTerm,
    keyType,
    brand,
    allEntriesQuery.data,
    searchQuery.data,
    keyTypeQuery.data,
    brandQuery.data,
  ]);

  const isLoading =
    allEntriesQuery.isLoading ||
    searchQuery.isLoading ||
    keyTypeQuery.isLoading ||
    brandQuery.isLoading;

  const hasNoData = !isLoading && (allEntriesQuery.data?.length ?? 0) === 0;
  const hasNoFilters = !searchTerm && !keyType && !brand;

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Card key={i}>
            <CardHeader>
              <Skeleton className="h-6 w-3/4" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-4 w-full" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  // Show import prompt when database is empty
  if (hasNoData && hasNoFilters) {
    return (
      <Card className="border-dashed">
        <CardContent className="flex flex-col items-center justify-center py-12 text-center">
          <div className="rounded-full bg-muted p-4 mb-4">
            <Database className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold mb-2">No Data Available</h3>
          <p className="text-sm text-muted-foreground mb-6 max-w-md">
            The database is currently empty. Import the NAKC (USA) dataset to get started with comprehensive car key specifications.
          </p>
          {onImportClick && (
            <Button onClick={onImportClick} size="lg" className="gap-2">
              <Upload className="h-4 w-4" />
              Import NAKC (USA) Dataset
            </Button>
          )}
        </CardContent>
      </Card>
    );
  }

  if (displayedEntries.length === 0) {
    return (
      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>No Results Found</AlertTitle>
        <AlertDescription>
          No car entries match your current search or filters. Try adjusting your criteria.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Showing {displayedEntries.length} {displayedEntries.length === 1 ? 'result' : 'results'}
      </p>
      {displayedEntries.map((entry, index) => (
        <Card
          key={index}
          className="cursor-pointer transition-all hover:shadow-md hover:border-primary/50 active:scale-[0.99]"
          onClick={() => onSelectEntry(entry)}
        >
          <CardHeader>
            <div className="flex items-start justify-between gap-4">
              <div>
                <CardTitle className="text-xl">
                  {entry.make} {entry.model}
                </CardTitle>
                <p className="mt-1 text-sm text-muted-foreground">
                  {Number(entry.yearRange.start)} - {Number(entry.yearRange.end)}
                </p>
              </div>
              <Badge variant="secondary">{formatKeyType(entry.specification.keyType)}</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid gap-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Blank Code:</span>
                <span className="font-mono font-medium">{entry.specification.blankCode}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Brand:</span>
                <span className="font-medium">{formatKeyBrand(entry.specification.brand)}</span>
              </div>
              {entry.specification.transponderId && (
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Transponder ID:</span>
                  <span className="font-mono text-xs">{entry.specification.transponderId}</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
