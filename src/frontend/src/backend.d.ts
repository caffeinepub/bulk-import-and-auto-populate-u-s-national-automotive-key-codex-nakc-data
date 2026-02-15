import type { Principal } from "@icp-sdk/core/principal";

export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;

export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}

export interface CutPosition {
    position: bigint;
    depth: bigint;
}

export type CarModel = string;

export interface InteractiveDiagram {
    sideView: Array<CutPosition>;
    frontView: Array<CutPosition>;
}

export type CarMake = string;

export interface CarEntry {
    model: CarModel;
    yearRange: YearRange;
    make: CarMake;
    specification: KeySpecification;
}

export interface YearRange {
    end: bigint;
    start: bigint;
}

export interface KeySpecification {
    diagramData: InteractiveDiagram;
    blankCode: string;
    keyType: KeyBlankType;
    brand: KeyBrand;
    imageGallery: Array<ExternalBlob>;
    transponderId: string;
}

export enum KeyBlankType {
    remote = "remote",
    smartKey = "smartKey",
    transponder = "transponder",
    laserCut = "laserCut",
    mechanical = "mechanical"
}

export enum KeyBrand {
    huf = "huf",
    jma = "jma",
    ilco = "ilco",
    silca = "silca"
}

export interface ImportItemFailure {
    id: string;
    reason: string;
}

export interface ImportSummary {
    created: bigint;
    updated: bigint;
    skipped: bigint;
    failed: bigint;
    failures: Array<ImportItemFailure>;
}

export interface backendInterface {
    addCarEntry(id: string, carEntry: CarEntry): Promise<void>;
    filterByBrand(brand: KeyBrand): Promise<Array<CarEntry>>;
    filterByKeyType(keyType: KeyBlankType): Promise<Array<CarEntry>>;
    getAllCarEntries(): Promise<Array<CarEntry>>;
    getCarEntriesByMake(make: CarMake): Promise<Array<CarEntry>>;
    getCarEntry(id: string): Promise<CarEntry>;
    getUniqueCarMakes(): Promise<Array<CarMake>>;
    searchCars(searchTerm: string): Promise<Array<CarEntry>>;
    updateCarEntry(id: string, carEntry: CarEntry): Promise<void>;
    bulkImportCarEntries(entries: Array<[string, CarEntry]>): Promise<ImportSummary>;
}
