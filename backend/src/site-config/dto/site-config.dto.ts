import { Type } from 'class-transformer';
import {
  IsArray,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  IsTimeZone,
  IsUrl,
  MaxLength,
  MinLength,
  Validate,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';

/**
 * Label overrides are a flat map of short strings. The keys are not pinned to a
 * list here on purpose: the list lives with the defaults in the frontend
 * (src/lib/ui-text.ts), and a new label should not need a backend deploy. The
 * shape, the count and the lengths are capped instead, so the column cannot be
 * used to store anything large or nested.
 */
@ValidatorConstraint({ name: 'uiText', async: false })
export class UiTextConstraint implements ValidatorConstraintInterface {
  validate(value: unknown): boolean {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
    const entries = Object.entries(value);
    return (
      entries.length <= 80 &&
      entries.every(
        ([key, text]) =>
          /^[a-z][A-Za-z0-9.]{0,63}$/.test(key) && typeof text === 'string' && text.length <= 300,
      )
    );
  }

  defaultMessage(): string {
    return 'uiText must be a flat object of up to 80 labels, each at most 300 characters';
  }
}

export class UpdateSiteConfigDto {
  @IsString()
  @MinLength(1)
  @MaxLength(120)
  name!: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  firstName?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  lastName?: string | null;

  @IsString()
  @MinLength(1)
  @MaxLength(200)
  title!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(500)
  metaDescription!: string;

  @IsOptional()
  @IsUrl({ require_tld: false })
  @MaxLength(500)
  url?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(400)
  headline?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  photoUrl?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  resumeUrl?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  location?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  status?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  statusSubtext?: string | null;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @MaxLength(120, { each: true })
  roles?: string[];

  @IsOptional()
  @IsIn(['light', 'dark'])
  defaultTheme?: 'light' | 'dark';

  /// Checked as a real IANA zone: the navbar clock formats with it, and an
  /// unknown zone makes Intl throw.
  @IsOptional()
  @IsTimeZone()
  timeZone?: string;

  @IsOptional()
  @Validate(UiTextConstraint)
  uiText?: Record<string, string>;
}

export class UpdateSocialLinksDto {
  @IsOptional()
  @IsString()
  @MaxLength(254)
  email?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  phone?: string | null;

  @IsOptional()
  @IsUrl({ require_tld: false })
  @MaxLength(500)
  github?: string | null;

  @IsOptional()
  @IsUrl({ require_tld: false })
  @MaxLength(500)
  linkedin?: string | null;

  @IsOptional()
  @IsUrl({ require_tld: false })
  @MaxLength(500)
  twitter?: string | null;

  @IsOptional()
  @IsUrl({ require_tld: false })
  @MaxLength(500)
  facebook?: string | null;
}

export class UpsertSectionMetaDto {
  @IsString()
  @MinLength(1)
  @MaxLength(64)
  @Type(() => String)
  id!: string;

  @IsOptional()
  @IsString()
  @MaxLength(8)
  index?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(64)
  label?: string | null;

  @IsString()
  @MinLength(1)
  @MaxLength(160)
  title!: string;

  @IsOptional()
  @IsString()
  @MaxLength(400)
  subtitle?: string | null;

  @IsOptional()
  @IsInt()
  @Type(() => Number)
  order?: number;
}
