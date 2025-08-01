import type { BaseEntity } from "./base.types";
import type { WCAGLevel, WCAGVersion } from "./common.types";

export interface WCAGCriterion extends BaseEntity {
  code: string;
  name: string;
  level: WCAGLevel;
  version: WCAGVersion;
  description: string;
}

export interface CreateWCAGCriterionDTO extends Omit<WCAGCriterion, 'id' | 'created_at' | 'updated_at'> {}