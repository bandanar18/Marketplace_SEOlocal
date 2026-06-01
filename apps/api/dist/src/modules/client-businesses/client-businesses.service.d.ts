import { PrismaService } from '../../prisma/prisma.service';
import { CreateClientBusinessDto, UpdateClientBusinessDto } from './client-businesses.dto';
export declare class ClientBusinessesService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    getAll(partnerId: string): Promise<{
        id: string;
        name: string;
        active: boolean;
        createdAt: Date;
        updatedAt: Date;
        state: string | null;
        partnerId: string;
        phone: string | null;
        city: string | null;
        website: string | null;
        gbpUrl: string | null;
        industry: string | null;
        address: string | null;
    }[]>;
    create(partnerId: string, dto: CreateClientBusinessDto): Promise<{
        id: string;
        name: string;
        active: boolean;
        createdAt: Date;
        updatedAt: Date;
        state: string | null;
        partnerId: string;
        phone: string | null;
        city: string | null;
        website: string | null;
        gbpUrl: string | null;
        industry: string | null;
        address: string | null;
    }>;
    update(partnerId: string, id: string, dto: UpdateClientBusinessDto): Promise<{
        id: string;
        name: string;
        active: boolean;
        createdAt: Date;
        updatedAt: Date;
        state: string | null;
        partnerId: string;
        phone: string | null;
        city: string | null;
        website: string | null;
        gbpUrl: string | null;
        industry: string | null;
        address: string | null;
    }>;
    remove(partnerId: string, id: string): Promise<{
        id: string;
        name: string;
        active: boolean;
        createdAt: Date;
        updatedAt: Date;
        state: string | null;
        partnerId: string;
        phone: string | null;
        city: string | null;
        website: string | null;
        gbpUrl: string | null;
        industry: string | null;
        address: string | null;
    }>;
}
