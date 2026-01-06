
import { Material, ThreadSize } from './types';

export const THREAD_SIZE_MAPPING: { [key in ThreadSize]: string } = {
  [ThreadSize.M20]: '1M',
  [ThreadSize.M25]: '2M',
  [ThreadSize.M32]: '3M',
  [ThreadSize.M40]: '4M',
  [ThreadSize.M50]: '5M',
};

export const MATERIAL_SUFFIXES: { [key in Material]: string } = {
  [Material.Brass]: '.OT',
  [Material.NickelPlatedBrass]: '.ON',
  [Material.StainlessSteel304]: '.X1',
  [Material.StainlessSteel316L]: '.X2',
  [Material.StainlessSteel316]: '.X3',
};

export const PRODUCT_PREFIX = 'YADP';
