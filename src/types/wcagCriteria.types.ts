import type { BaseEntity } from './base.types';
import type { WCAGLevel, WCAGVersion } from './common.types';

export type WCAGPrinciple = 'Perceptible' | 'Operable' | 'Comprensible' | 'Robusto';

export interface WCAGCriterion extends BaseEntity {
  code: string;
  principle: WCAGPrinciple;
  guideline: string;
  description: string;
  level: WCAGLevel;
  version: WCAGVersion;
}

export interface CreateWCAGCriterionDTO
  extends Omit<WCAGCriterion, keyof BaseEntity> {}

export interface UpdateWCAGCriterionDTO
  extends Partial<Omit<WCAGCriterion, keyof BaseEntity>> {}