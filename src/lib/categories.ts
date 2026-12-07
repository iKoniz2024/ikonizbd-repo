import type { Db, ObjectId } from 'mongodb';

export type CmsCategoryType = 'service' | 'portfolio';

export interface CmsCategory {
  id: string;
  type: CmsCategoryType;
  name: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CmsCategoryDoc {
  _id?: ObjectId;
  type: CmsCategoryType;
  name: string;
  normalizedName: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export function normalizeCategoryName(name: string): string {
  return name.trim().toLowerCase();
}

export async function isCmsCategorySelectable(
  db: Db,
  type: CmsCategoryType,
  name: string,
  unchangedCategory?: string
): Promise<boolean> {
  const normalizedName = normalizeCategoryName(name);
  if (!normalizedName) return false;

  const category = await db.collection<CmsCategoryDoc>('cms_categories').findOne({
    type,
    normalizedName,
  });

  return Boolean(category && (category.isActive || name.trim() === unchangedCategory));
}
