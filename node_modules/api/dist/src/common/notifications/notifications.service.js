"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var NotificationsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationsService = void 0;
const common_1 = require("@nestjs/common");
let NotificationsService = NotificationsService_1 = class NotificationsService {
    logger = new common_1.Logger(NotificationsService_1.name);
    async sendEmail(to, subject, htmlContent) {
        this.logger.log(`[MOCK EMAIL] To: ${to} | Subject: ${subject}`);
        this.logger.debug(`[MOCK EMAIL CONTENT]\n${htmlContent}`);
        return true;
    }
    async notifyAgencyNewOrder(agencyEmail, orderNumber) {
        await this.sendEmail(agencyEmail, `¡Nueva orden recibida! #${orderNumber}`, `<p>Hola, tienes una nueva orden pendiente de revisión: #${orderNumber}.</p><p>Ingresa al dashboard para ver los detalles.</p>`);
    }
    async notifyClientOrderAccepted(clientEmail, orderNumber) {
        await this.sendEmail(clientEmail, `Tu pedido ha sido aceptado #${orderNumber}`, `<p>Hola, la agencia ha aceptado tu pedido #${orderNumber}.</p><p>Por favor realiza el pago para que comiencen a trabajar.</p>`);
    }
    async notifyClientDeliverableReady(clientEmail, orderNumber, agencyName) {
        await this.sendEmail(clientEmail, `Nuevos entregables listos - Pedido #${orderNumber}`, `<p>Hola, la agencia ${agencyName} ha subido nuevos entregables para tu pedido.</p><p>Ingresa a tu panel para revisarlos y dejar tus comentarios o aprobar el pedido.</p>`);
    }
    async notifyPasswordReset(email, token) {
        const resetLink = `http://localhost:5173/reset-password?token=${token}`;
        await this.sendEmail(email, 'Recuperación de Contraseña - SEO Local Market', `<p>Has solicitado restablecer tu contraseña.</p><p>Haz clic en el siguiente enlace para crear una nueva:</p><p><a href="${resetLink}">${resetLink}</a></p><p>Este enlace expirará en 1 hora.</p>`);
    }
};
exports.NotificationsService = NotificationsService;
exports.NotificationsService = NotificationsService = NotificationsService_1 = __decorate([
    (0, common_1.Injectable)()
], NotificationsService);
//# sourceMappingURL=notifications.service.js.map