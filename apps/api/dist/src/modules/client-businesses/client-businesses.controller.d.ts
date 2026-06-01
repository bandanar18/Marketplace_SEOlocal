import { ClientBusinessesService } from './client-businesses.service';
import { CreateClientBusinessDto, UpdateClientBusinessDto } from './client-businesses.dto';
export declare class ClientBusinessesController {
    private readonly svc;
    constructor(svc: ClientBusinessesService);
    getAll(req: any): Promise<{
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
    create(req: any, dto: CreateClientBusinessDto): Promise<{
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
    update(req: any, id: string, dto: UpdateClientBusinessDto): Promise<{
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
    remove(req: any, id: string): Promise<{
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
