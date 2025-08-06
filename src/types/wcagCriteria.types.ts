import type { BaseEntity } from './base.types';

export type WCAGPrinciple = 'Perceptible' | 'Operable' | 'Comprensible' | 'Robusto';

export type WCAGLevel = 'A' | 'AA' | 'AAA';

export type WCAGVersion = '2.0' | '2.1' | '2.2';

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