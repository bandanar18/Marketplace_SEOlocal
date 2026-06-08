import { Injectable, BadRequestException, NotFoundException, ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { NotificationsService } from '../../common/notifications/notifications.service';
import { randomBytes } from 'crypto';

@Injectable()
export class OrdersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
  ) {}

  async createCheckoutOrder(partnerId: string, items: any[]) {
    if (!items || items.length === 0) throw new BadRequestException('Cart is empty');

    let subtotal = 0;
    const linePackages: Array<{ lineData: any; deliverableTypes: string[] }> = [];

    for (const item of items) {
      const pkg = await this.prisma.servicePackage.findUnique({
        where: { id: item.servicePackageId },
        include: { agencyProfile: true },
      });
      if (!pkg) throw new BadRequestException(`Service package ${item.servicePackageId} not found`);

      const lineSubtotal = Number(pkg.price) * (item.quantity || 1);
      subtotal += lineSubtotal;

      const deliverableTypes = Array.isArray(pkg.deliverables) ? (pkg.deliverables as string[]) : [];

      linePackages.push({
        lineData: {
          servicePackageId: pkg.id,
          agencyProfileId: pkg.agencyProfileId,
          clientBusinessId: item.clientBusinessId ?? null,
          productName: pkg.title,
          quantity: item.quantity || 1,
          priceUnit: pkg.price,
          priceSubtotal: lineSubtotal,
          status: 'draft',
        },
        deliverableTypes,
      });
    }

    const orderNumber = `ORD-${randomBytes(4).toString('hex').toUpperCase()}`;

    // Create order with lines, then add deliverable result records per line
    const order = await this.prisma.order.create({
      data: {
        partnerId,
        orderNumber,
        status: 'draft',
        amountSubtotal: subtotal,
        amountTax: 0,
        amountTotal: subtotal,
        orderLines: { create: linePackages.map(lp => lp.lineData) },
      },
      include: { orderLines: true },
    });

    // Auto-create ServiceDeliverableResult records per line
    for (let i = 0; i < order.orderLines.length; i++) {
      const line = order.orderLines[i];
      const types = linePackages[i]?.deliverableTypes ?? [];
      if (types.length > 0) {
        await this.prisma.serviceDeliverableResult.createMany({
          data: types.map(type => ({ orderLineId: line.id, type, status: 'pending' })),
        });
      }

      // Notify the agency
      const agencyUser = await this.prisma.resUser.findFirst({
        where: { role: 'agency', ownedAgencies: { some: { id: line.agencyProfileId } } },
      });
      if (agencyUser) {
        await this.notifications.notifyAgencyNewOrder(agencyUser.login, orderNumber);
      }
    }

    return order;
  }

  async getOrdersByPartner(partnerId: string) {
    return this.prisma.order.findMany({
      where: { partnerId },
      include: {
        orderLines: {
          include: {
            agencyProfile: true,
            clientBusiness: true,
            servicePackage: { include: { template: { include: { category: true } } } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getOrderDetail(partnerId: string, orderId: string) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: {
        orderLines: {
          include: {
            agencyProfile: { include: { gbpProfile: true } },
            clientBusiness: true,
            servicePackage: { include: { template: { include: { category: true } } } },
            updates: { orderBy: { createdAt: 'asc' } },
            deliverableResults: { orderBy: { createdAt: 'asc' } },
          },
        },
      },
    });
    if (!order) throw new NotFoundException('Orden no encontrada');
    if (order.partnerId !== partnerId) throw new ForbiddenException();
    return order;
  }

  async addClientUpdate(partnerId: string, orderLineId: string, message: string, authorName: string) {
    // Verify ownership
    const line = await this.prisma.orderLine.findUnique({
      where: { id: orderLineId },
      include: { order: true },
    });
    if (!line) throw new NotFoundException();
    if (line.order.partnerId !== partnerId) throw new ForbiddenException();

    return this.prisma.serviceUpdate.create({
      data: { orderLineId, authorRole: 'client', authorName, message },
    });
  }

  async createReview(
    partnerId: string,
    orderLineId: string,
    rating: number,
    content: string,
    title?: string,
  ) {
    const line = await this.prisma.orderLine.findUnique({
      where: { id: orderLineId },
      include: { order: true },
    });
    if (!line) throw new NotFoundException('Línea de orden no encontrada');
    if (line.order.partnerId !== partnerId) throw new ForbiddenException();
    if (line.status !== 'completed')
      throw new BadRequestException('Solo puedes dejar una reseña cuando el servicio está completado');

    const existing = await this.prisma.marketplaceReview.findFirst({
      where: { agencyId: line.agencyProfileId, authorEmail: `orderline:${orderLineId}` },
    });
    if (existing) throw new BadRequestException('Ya dejaste una reseña para este servicio');

    const partner = await this.prisma.resPartner.findUnique({ where: { id: partnerId } });

    return this.prisma.marketplaceReview.create({
      data: {
        agencyId: line.agencyProfileId,
        authorName: partner?.name ?? 'Cliente',
        authorEmail: `orderline:${orderLineId}`,
        rating: Math.min(5, Math.max(1, rating)),
        title: title?.trim() || null,
        content,
        moderationStatus: 'pending',
      },
    });
  }

  async acceptDelivery(partnerId: string, orderLineId: string) {
    const line = await this.prisma.orderLine.findUnique({
      where: { id: orderLineId },
      include: { order: true, agencyProfile: true },
    });
    if (!line) throw new NotFoundException('Línea de orden no encontrada');
    if (line.order.partnerId !== partnerId) throw new ForbiddenException();
    if (line.status !== 'delivered')
      throw new BadRequestException('Solo puedes aceptar entregas en estado "entregado"');

    await this.prisma.orderLine.update({
      where: { id: orderLineId },
      data: { status: 'completed' },
    });

    // Auto-message to notify the agency
    await this.prisma.serviceUpdate.create({
      data: {
        orderLineId,
        authorRole: 'system',
        authorName: 'Sistema',
        message: '✅ El cliente ha aceptado la entrega. El servicio ha sido completado exitosamente.',
      },
    });

    // Check if all lines in the order are completed → update order status
    const pendingLines = await this.prisma.orderLine.count({
      where: {
        orderId: line.orderId,
        status: { notIn: ['completed', 'rejected', 'cancelled'] },
      },
    });
    if (pendingLines === 0) {
      await this.prisma.order.update({
        where: { id: line.orderId },
        data: { status: 'completed' },
      });
    }

    return { ok: true };
  }

  async simulatePayment(partnerId: string, orderId: string) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { orderLines: true },
    });

    if (!order) throw new NotFoundException('Orden no encontrada');
    if (order.partnerId !== partnerId) throw new ForbiddenException();
    if (order.status !== 'pending_payment') {
      throw new BadRequestException('La orden no está pendiente de pago');
    }

    return this.prisma.$transaction(async (tx) => {
      const updatedOrder = await tx.order.update({
        where: { id: orderId },
        data: { status: 'paid' },
      });

      await tx.payment.create({
        data: {
          orderId,
          amount: order.amountTotal,
          currency: order.currency,
          provider: 'simulated',
          status: 'completed',
          transactionId: `TX-${randomBytes(8).toString('hex').toUpperCase()}`,
        },
      });

      // Only move lines that were accepted (pending_payment) → assigned
      await tx.orderLine.updateMany({
        where: { orderId, status: 'pending_payment' },
        data: { status: 'assigned' },
      });

      return updatedOrder;
    });
  }

  // --- MESSAGES ---

  async getMessages(userId: string, lineId: string) {
    const user = await this.prisma.resUser.findUnique({
      where: { id: userId },
      include: { ownedAgencies: true },
    });
    if (!user) throw new UnauthorizedException();

    const line = await this.prisma.orderLine.findUnique({
      where: { id: lineId },
      include: { order: true },
    });
    if (!line) throw new NotFoundException('Línea de orden no encontrada');

    // Verify access
    const isClient = line.order.partnerId === user.partnerId;
    const isAgency = user.ownedAgencies.some((a) => a.id === line.agencyProfileId);

    if (!isClient && !isAgency && user.role !== 'super_admin') {
      throw new ForbiddenException('No tienes acceso a los mensajes de esta orden');
    }

    return this.prisma.message.findMany({
      where: { orderLineId: lineId },
      orderBy: { createdAt: 'asc' },
      include: { sender: { include: { partner: true } } },
    });
  }

  async sendMessage(userId: string, lineId: string, content: string) {
    const user = await this.prisma.resUser.findUnique({
      where: { id: userId },
      include: { ownedAgencies: true },
    });
    if (!user) throw new UnauthorizedException();

    const line = await this.prisma.orderLine.findUnique({
      where: { id: lineId },
      include: { order: true },
    });
    if (!line) throw new NotFoundException('Línea de orden no encontrada');

    const isClient = line.order.partnerId === user.partnerId;
    const isAgency = user.ownedAgencies.some((a) => a.id === line.agencyProfileId);

    if (!isClient && !isAgency && user.role !== 'super_admin') {
      throw new ForbiddenException('No tienes permiso para enviar mensajes aquí');
    }

    return this.prisma.message.create({
      data: {
        orderLineId: lineId,
        senderId: userId,
        senderRole: user.role,
        content: content.trim(),
      },
      include: { sender: { include: { partner: true } } },
    });
  }
}
