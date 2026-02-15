import { KeyBlankType, KeyBrand } from '../backend';

export function formatKeyType(type: KeyBlankType): string {
  const typeMap: Record<KeyBlankType, string> = {
    [KeyBlankType.laserCut]: 'Laser Cut',
    [KeyBlankType.transponder]: 'Transponder',
    [KeyBlankType.remote]: 'Remote',
    [KeyBlankType.mechanical]: 'Mechanical',
    [KeyBlankType.smartKey]: 'Smart Key',
  };
  return typeMap[type] || type;
}

export function formatKeyBrand(brand: KeyBrand): string {
  const brandMap: Record<KeyBrand, string> = {
    [KeyBrand.ilco]: 'Ilco',
    [KeyBrand.silca]: 'Silca',
    [KeyBrand.jma]: 'JMA',
    [KeyBrand.huf]: 'HUF',
  };
  return brandMap[brand] || brand;
}
