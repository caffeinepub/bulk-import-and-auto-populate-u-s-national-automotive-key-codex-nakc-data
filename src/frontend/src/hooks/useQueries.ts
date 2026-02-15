import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { CarEntry, KeyBlankType, KeyBrand, CarMake } from '../backend';
import type { ImportSummary } from '../types/import';

export function useAllCarEntries() {
  const { actor, isFetching } = useActor();

  return useQuery<CarEntry[]>({
    queryKey: ['carEntries'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllCarEntries();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSearchCars(searchTerm: string) {
  const { actor, isFetching } = useActor();

  return useQuery<CarEntry[]>({
    queryKey: ['searchCars', searchTerm],
    queryFn: async () => {
      if (!actor || !searchTerm) return [];
      return actor.searchCars(searchTerm);
    },
    enabled: !!actor && !isFetching && searchTerm.length > 0,
  });
}

export function useFilterByKeyType(keyType: KeyBlankType | null) {
  const { actor, isFetching } = useActor();

  return useQuery<CarEntry[]>({
    queryKey: ['filterByKeyType', keyType],
    queryFn: async () => {
      if (!actor || !keyType) return [];
      return actor.filterByKeyType(keyType);
    },
    enabled: !!actor && !isFetching && !!keyType,
  });
}

export function useFilterByBrand(brand: KeyBrand | null) {
  const { actor, isFetching } = useActor();

  return useQuery<CarEntry[]>({
    queryKey: ['filterByBrand', brand],
    queryFn: async () => {
      if (!actor || !brand) return [];
      return actor.filterByBrand(brand);
    },
    enabled: !!actor && !isFetching && !!brand,
  });
}

export function useCarEntriesByMake(make: CarMake | null) {
  const { actor, isFetching } = useActor();

  return useQuery<CarEntry[]>({
    queryKey: ['carEntriesByMake', make],
    queryFn: async () => {
      if (!actor || !make) return [];
      return actor.getCarEntriesByMake(make);
    },
    enabled: !!actor && !isFetching && !!make,
  });
}

export function useUniqueCarMakes() {
  const { actor, isFetching } = useActor();

  return useQuery<CarMake[]>({
    queryKey: ['uniqueCarMakes'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getUniqueCarMakes();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddCarEntry() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, carEntry }: { id: string; carEntry: CarEntry }) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.addCarEntry(id, carEntry);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['carEntries'] });
      queryClient.invalidateQueries({ queryKey: ['uniqueCarMakes'] });
    },
  });
}

export function useBulkImportCarEntries() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (entries: Array<[string, CarEntry]>): Promise<ImportSummary> => {
      if (!actor) throw new Error('Actor not initialized');
      
      // Check if the backend has the bulkImportCarEntries method
      if ('bulkImportCarEntries' in actor && typeof (actor as any).bulkImportCarEntries === 'function') {
        return (actor as any).bulkImportCarEntries(entries);
      }
      
      // Fallback: import entries one by one using addCarEntry
      let created = 0;
      let failed = 0;
      const failures: Array<{ id: string; reason: string }> = [];

      for (const [id, carEntry] of entries) {
        try {
          await actor.addCarEntry(id, carEntry);
          created++;
        } catch (error) {
          failed++;
          failures.push({
            id,
            reason: error instanceof Error ? error.message : 'Unknown error',
          });
        }
      }

      return {
        created: BigInt(created),
        updated: BigInt(0),
        skipped: BigInt(0),
        failed: BigInt(failed),
        failures,
      };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['carEntries'] });
      queryClient.invalidateQueries({ queryKey: ['uniqueCarMakes'] });
      queryClient.invalidateQueries({ queryKey: ['searchCars'] });
      queryClient.invalidateQueries({ queryKey: ['filterByKeyType'] });
      queryClient.invalidateQueries({ queryKey: ['filterByBrand'] });
      queryClient.invalidateQueries({ queryKey: ['carEntriesByMake'] });
    },
  });
}
