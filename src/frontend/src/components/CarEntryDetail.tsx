import { X } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import type { CarEntry } from '../backend';
import { formatKeyType, formatKeyBrand } from '../lib/formatters';
import { ImageGallery } from './ImageGallery';
import { InteractiveDiagram } from './InteractiveDiagram';

interface CarEntryDetailProps {
  entry: CarEntry;
  onClose: () => void;
}

export function CarEntryDetail({ entry, onClose }: CarEntryDetailProps) {
  return (
    <Card className="h-fit shadow-md">
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <CardTitle className="text-2xl">
              {entry.make} {entry.model}
            </CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">
              {Number(entry.yearRange.start)} - {Number(entry.yearRange.end)}
            </p>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} className="shrink-0 rounded-md">
            <X className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-3">
          <div className="flex items-center justify-between py-2">
            <span className="text-sm font-medium text-muted-foreground">Key Type</span>
            <Badge variant="secondary" className="font-medium">{formatKeyType(entry.specification.keyType)}</Badge>
          </div>
          <Separator />
          <div className="flex items-center justify-between py-2">
            <span className="text-sm font-medium text-muted-foreground">Brand</span>
            <span className="font-semibold">{formatKeyBrand(entry.specification.brand)}</span>
          </div>
          <Separator />
          <div className="flex items-center justify-between py-2">
            <span className="text-sm font-medium text-muted-foreground">Blank Code</span>
            <span className="font-mono font-semibold">{entry.specification.blankCode}</span>
          </div>
          {entry.specification.transponderId && (
            <>
              <Separator />
              <div className="flex items-center justify-between py-2">
                <span className="text-sm font-medium text-muted-foreground">Transponder ID</span>
                <span className="font-mono text-xs font-medium">{entry.specification.transponderId}</span>
              </div>
            </>
          )}
        </div>

        <Tabs defaultValue="gallery" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="gallery">Gallery</TabsTrigger>
            <TabsTrigger value="diagram">Diagram</TabsTrigger>
          </TabsList>
          <TabsContent value="gallery" className="mt-4">
            <ImageGallery images={entry.specification.imageGallery} />
          </TabsContent>
          <TabsContent value="diagram" className="mt-4">
            <InteractiveDiagram diagramData={entry.specification.diagramData} />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
