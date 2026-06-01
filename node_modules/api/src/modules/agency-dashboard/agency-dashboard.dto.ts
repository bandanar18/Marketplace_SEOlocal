import { IsString, IsOptional, IsBoolean, IsNumber, Min } from 'class-validator';

export class UpdateGbpProfileDto {
  @IsOptional()
  @IsString()
  businessName?: string;

  @IsOptional()
  @IsString()
  primaryPhone?: string;

  @IsOptional()
  @IsString()
  websiteUrl?: string;

  @IsOptional()
  @IsString()
  addressLine1?: string;

  @IsOptional()
  @IsString()
  city?: string;

  @IsOptional()
  @IsString()
  state?: string;

  @IsOptional()
  @IsString()
  country?: string;

  @IsOptional()
  @IsNumber()
  latitude?: number;

  @IsOptional()
  @IsNumber()
  longitude?: number;
}

export class UpdateAgencyProfileDto {
  @IsOptional()
  @IsString()
  agencyDescription?: string;

  @IsOptional()
  @IsString()
  serviceAreaMode?: string;
}

export class UpdateStorefrontDto {
  @IsOptional()
  @IsString()
  publicTitle?: string;

  @IsOptional()
  @IsString()
  shortDescription?: string;

  @IsOptional()
  @IsString()
  longDescription?: string;

  @IsOptional()
  @IsString()
  seoTitle?: string;

  @IsOptional()
  @IsString()
  seoDescription?: string;
}

export class CreateServicePackageDto {
  @IsString()
  templateId: string;

  @IsString()
  title: string;

  @IsString()
  shortDescription: string;

  @IsOptional()
  @IsString()
  longDescription?: string;

  @IsNumber()
  @Min(0)
  price: number;

  @IsOptional()
  @IsString()
  currency?: string;

  @IsOptional()
  @IsString()
  duration?: string;

  @IsOptional()
  @IsBoolean()
  isRecurring?: boolean;

  @IsOptional()
  @IsString()
  recurringCycle?: string;

  @IsOptional()
  deliverables?: string[];
}

export class UpdateServicePackageDto extends CreateServicePackageDto {
  @IsOptional()
  @IsString()
  status?: string;
}
