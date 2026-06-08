import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  async sendEmail(to: string, subject: string, htmlContent: string) {
    // En una implementación real, aquí se integraría Resend, SendGrid, Amazon SES, etc.
    this.logger.log(`[MOCK EMAIL] To: ${to} | Subject: ${subject}`);
    this.logger.debug(`[MOCK EMAIL CONTENT]\n${htmlContent}`);
    return true;
  }

  async notifyAgencyNewOrder(agencyEmail: string, orderNumber: string) {
    await this.sendEmail(
      agencyEmail,
      `¡Nueva orden recibida! #${orderNumber}`,
      `<p>Hola, tienes una nueva orden pendiente de revisión: #${orderNumber}.</p><p>Ingresa al dashboard para ver los detalles.</p>`
    );
  }

  async notifyClientOrderAccepted(clientEmail: string, orderNumber: string) {
    await this.sendEmail(
      clientEmail,
      `Tu pedido ha sido aceptado #${orderNumber}`,
      `<p>Hola, la agencia ha aceptado tu pedido #${orderNumber}.</p><p>Por favor realiza el pago para que comiencen a trabajar.</p>`
    );
  }

  async notifyClientDeliverableReady(clientEmail: string, orderNumber: string, agencyName: string) {
    await this.sendEmail(
      clientEmail,
      `Nuevos entregables listos - Pedido #${orderNumber}`,
      `<p>Hola, la agencia ${agencyName} ha subido nuevos entregables para tu pedido.</p><p>Ingresa a tu panel para revisarlos y dejar tus comentarios o aprobar el pedido.</p>`
    );
  }

  async notifyPasswordReset(email: string, token: string) {
    // This assumes frontend runs on localhost:5173 for development or real domain in prod.
    // Replace with env var in real production app
    const resetLink = `http://localhost:5173/reset-password?token=${token}`;
    await this.sendEmail(
      email,
      'Recuperación de Contraseña - SEO Local Market',
      `<p>Has solicitado restablecer tu contraseña.</p><p>Haz clic en el siguiente enlace para crear una nueva:</p><p><a href="${resetLink}">${resetLink}</a></p><p>Este enlace expirará en 1 hora.</p>`
    );
  }
}
