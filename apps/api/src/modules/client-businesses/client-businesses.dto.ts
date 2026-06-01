import { IsString, IsOptional, MaxLength } from 'class-validator';

export class CreateClientBusinessDto {
  @IsString() @MaxLength(255) name: string;
  @IsOptional() @IsString() @MaxLength(100) industry?: string;
  @IsOptional() @IsString() @MaxLength(100) city?: string;
  @IsOptional() @IsString() @MaxLength(100) state?: string;
  @IsOptional() @IsString() @MaxLength(255) address?: string;
  @IsOptional() @IsString() @MaxLength(50)  phone?: string;
  @IsOptional() @IsString() website?: string;
  @IsOptional() @IsString() gbpUrl?: string;
}

export class UpdateClientBusinessDto {
  @IsOptional() @IsString() @MaxLength(255) name?: string;
  @IsOptional() @IsString() @MaxLength(100) industry?: string;
  @IsOptional() @IsString() @MaxLength(100) city?: string;
  @IsOptional() @IsString() @MaxLength(100) state?: string;
  @IsOptional() @IsString() @MaxLength(255) address?: string;
  @IsOptional() @IsString() @MaxLength(50)  phone?: string;
  @IsOptional() @IsString() website?: string;
  @IsOptional() @IsString() gbpUrl?: string;
}
