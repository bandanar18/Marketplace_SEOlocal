import { Injectable, BadRequestException, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { randomBytes } from 'crypto';

@Injectable()
export class OrdersService {
  constructor(private readonly prisma: PrismaService) {}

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
}
