import { useState } from 'react';
import { ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import type { InteractiveDiagram as DiagramType } from '../backend';

interface InteractiveDiagramProps {
  diagramData: DiagramType;
}

export function InteractiveDiagram({ diagramData }: InteractiveDiagramProps) {
  const [zoom, setZoom] = useState(1);
  const [view, setView] = useState<'front' | 'side'>('front');

  const handleZoomIn = () => setZoom((prev) => Math.min(prev + 0.25, 3));
  const handleZoomOut = () => setZoom((prev) => Math.max(prev - 0.25, 0.5));
  const handleReset = () => setZoom(1);

  const currentView = view === 'front' ? diagramData.frontView : diagramData.sideView;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Tabs value={view} onValueChange={(v) => setView(v as 'front' | 'side')}>
          <TabsList>
            <TabsTrigger value="front">Front View</TabsTrigger>
            <TabsTrigger value="side">Side View</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="flex gap-1">
          <Button variant="outline" size="icon" onClick={handleZoomOut} disabled={zoom <= 0.5}>
            <ZoomOut className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" onClick={handleReset}>
            <RotateCcw className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" onClick={handleZoomIn} disabled={zoom >= 3}>
            <ZoomIn className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="overflow-auto rounded-lg border bg-muted/30 p-4">
        <div
          className="relative mx-auto"
          style={{
            width: `${300 * zoom}px`,
            height: `${200 * zoom}px`,
            transition: 'all 0.2s ease',
          }}
        >
          <svg
            width="100%"
            height="100%"
            viewBox="0 0 300 200"
            className="rounded-lg bg-background"
          >
            {/* Key blank outline */}
            <rect
              x="50"
              y="50"
              width="200"
              height="100"
              rx="5"
              fill="oklch(var(--muted))"
              stroke="oklch(var(--border))"
              strokeWidth="2"
            />

            {/* Cut positions */}
            <TooltipProvider>
              {currentView.map((cut, index) => {
                const x = 70 + (Number(cut.position) * 160) / 10;
                const depth = Number(cut.depth);
                const y = 50 + (depth * 20);

                return (
                  <Tooltip key={index}>
                    <TooltipTrigger asChild>
                      <g className="cursor-pointer transition-all hover:opacity-80">
                        <line
                          x1={x}
                          y1="50"
                          x2={x}
                          y2={y}
                          stroke="oklch(var(--primary))"
                          strokeWidth="3"
                          strokeLinecap="round"
                        />
                        <circle
                          cx={x}
                          cy={y}
                          r="4"
                          fill="oklch(var(--primary))"
                          stroke="oklch(var(--background))"
                          strokeWidth="2"
                        />
                        <text
                          x={x}
                          y="45"
                          textAnchor="middle"
                          fontSize="10"
                          fill="oklch(var(--foreground))"
                          fontWeight="600"
                        >
                          {Number(cut.position)}
                        </text>
                      </g>
                    </TooltipTrigger>
                    <TooltipContent>
                      <div className="text-xs">
                        <p>
                          <strong>Position:</strong> {Number(cut.position)}
                        </p>
                        <p>
                          <strong>Depth:</strong> {depth}
                        </p>
                      </div>
                    </TooltipContent>
                  </Tooltip>
                );
              })}
            </TooltipProvider>
          </svg>
        </div>
      </div>

      <div className="rounded-lg bg-muted/30 p-4">
        <h4 className="mb-2 text-sm font-semibold">Cut Specifications</h4>
        <div className="grid gap-2 text-xs">
          {currentView.map((cut, index) => (
            <div key={index} className="flex items-center justify-between">
              <span className="text-muted-foreground">Position {Number(cut.position)}:</span>
              <span className="font-mono font-medium">Depth {Number(cut.depth)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
