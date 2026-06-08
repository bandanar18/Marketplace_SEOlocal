export declare class NotificationsService {
    private readonly logger;
    sendEmail(to: string, subject: string, htmlContent: string): Promise<boolean>;
    notifyAgencyNewOrder(agencyEmail: string, orderNumber: string): Promise<void>;
    notifyClientOrderAccepted(clientEmail: string, orderNumber: string): Promise<void>;
    notifyClientDeliverableReady(clientEmail: string, orderNumber: string, agencyName: string): Promise<void>;
    notifyPasswordReset(email: string, token: string): Promise<void>;
}
