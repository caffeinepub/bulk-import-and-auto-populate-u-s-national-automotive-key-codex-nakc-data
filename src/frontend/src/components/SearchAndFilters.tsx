import { useState } from 'react';
import { Search, Filter, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { KeyBlankType, KeyBrand } from '../backend';
import { useSearchStore } from '../lib/searchStore';

export function SearchAndFilters() {
  const { searchTerm, keyType, brand, setSearchTerm, setKeyType, setBrand, clearFilters } = useSearchStore();
  const [localSearch, setLocalSearch] = useState(searchTerm);

  const handleSearch = () => {
    setSearchTerm(localSearch);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const activeFiltersCount = [keyType, brand].filter(Boolean).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by make or model..."
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            onKeyPress={handleKeyPress}
            className="pl-10 h-11"
          />
        </div>
        <Button onClick={handleSearch} className="sm:w-auto h-11">
          Search
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-semibold">Filters</span>
        </div>

        <Select value={keyType || ''} onValueChange={(value) => setKeyType(value as KeyBlankType)}>
          <SelectTrigger className="w-[180px] h-10">
            <SelectValue placeholder="Key Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="laserCut">Laser Cut</SelectItem>
            <SelectItem value="transponder">Transponder</SelectItem>
            <SelectItem value="remote">Remote</SelectItem>
            <SelectItem value="mechanical">Mechanical</SelectItem>
            <SelectItem value="smartKey">Smart Key</SelectItem>
          </SelectContent>
        </Select>

        <Select value={brand || ''} onValueChange={(value) => setBrand(value as KeyBrand)}>
          <SelectTrigger className="w-[180px] h-10">
            <SelectValue placeholder="Key Brand" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ilco">Ilco</SelectItem>
            <SelectItem value="silca">Silca</SelectItem>
            <SelectItem value="jma">JMA</SelectItem>
            <SelectItem value="huf">HUF</SelectItem>
          </SelectContent>
        </Select>

        {activeFiltersCount > 0 && (
          <>
            <Badge variant="secondary" className="gap-1 font-medium">
              {activeFiltersCount} active
            </Badge>
            <Button variant="ghost" size="sm" onClick={clearFilters} className="gap-1 h-8">
              <X className="h-3 w-3" />
              Clear all
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
