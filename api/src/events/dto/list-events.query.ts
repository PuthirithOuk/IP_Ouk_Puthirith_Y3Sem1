import { Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { CATEGORIES, type Category } from '../event.entity.js';

export const SORT_FIELDS = ['startsAt', 'title', 'createdAt'] as const;

// GET /events?category=talk&search=lab&sort=title&order=asc&page=2&pageSize=10
// Query values always arrive as strings: @Type(() => Number) turns "2" into 2.
export class ListEventsQuery {
  @IsOptional()
  @IsIn(CATEGORIES)
  category?: Category;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  search?: string;

  // TODO A1: sort (one of SORT_FIELDS, default 'startsAt'), order ('asc' | 'desc',
  // default 'asc'), page (integer from 1, default 1) and pageSize (integer 1 to 50,
  // default 10). Query values arrive as strings: use @Type(() => Number).
}
