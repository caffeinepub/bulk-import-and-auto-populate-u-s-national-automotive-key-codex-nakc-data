import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { SearchAndFilters } from './components/SearchAndFilters';
import { CarEntryList } from './components/CarEntryList';
import { CarEntryDetail } from './components/CarEntryDetail';
import { ImportNAKCDialog } from './components/ImportNAKCDialog';
import { useState } from 'react';
import type { CarEntry } from './backend';
import { ThemeProvider } from 'next-themes';
import { Toaster } from '@/components/ui/sonner';

function App() {
  const [selectedEntry, setSelectedEntry] = useState<CarEntry | null>(null);
  const [importDialogOpen, setImportDialogOpen] = useState(false);

  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <div className="flex min-h-screen flex-col bg-background">
        <Header onImportClick={() => setImportDialogOpen(true)} />
        <main className="flex-1">
          <div className="container mx-auto px-4 py-8">
            <div className="mb-8">
              <h1 className="mb-2 text-4xl font-bold tracking-tight">Car Key Codex</h1>
              <p className="text-lg text-muted-foreground">
                Comprehensive database of car key specifications and blanks
              </p>
            </div>
            
            <SearchAndFilters />
            
            <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_400px]">
              <div>
                <CarEntryList 
                  onSelectEntry={setSelectedEntry}
                  onImportClick={() => setImportDialogOpen(true)}
                />
              </div>
              
              {selectedEntry && (
                <div className="lg:sticky lg:top-8 lg:self-start">
                  <CarEntryDetail entry={selectedEntry} onClose={() => setSelectedEntry(null)} />
                </div>
              )}
            </div>
          </div>
        </main>
        <Footer />
        <ImportNAKCDialog 
          open={importDialogOpen} 
          onOpenChange={setImportDialogOpen}
        />
        <Toaster />
      </div>
    </ThemeProvider>
  );
}

export default App;
