import { Controller, Post, Body, Get, Param, UseGuards, Request } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { JwtAuthGuard } from '../../common/jwt-auth.guard';

@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @UseGuards(JwtAuthGuard)
  @Post('checkout')
  checkout(@Request() req: any, @Body() body: { items: any[] }) {
    return this.ordersService.createCheckoutOrder(req.user.partnerId, body.items);
  }

  @UseGuards(JwtAuthGuard)
  @Get('my-orders')
  getMyOrders(@Request() req: any) {
    return this.ordersService.getOrdersByPartner(req.user.partnerId);
  }

  @UseGuards(JwtAuthGuard)
  @Get('my-orders/:id')
  getOrderDetail(@Request() req: any, @Param('id') id: string) {
    return this.ordersService.getOrderDetail(req.user.partnerId, id);
  }

  @UseGuards(JwtAuthGuard)
  @Post('order-lines/:lineId/updates')
  addClientUpdate(
    @Request() req: any,
    @Param('lineId') lineId: string,
    @Body() body: { message: string },
  ) {
    return this.ordersService.addClientUpdate(
      req.user.partnerId, lineId, body.message, req.user.name,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Post('order-lines/:lineId/review')
  createReview(
    @Request() req: any,
    @Param('lineId') lineId: string,
    @Body() body: { rating: number; content: string; title?: string },
  ) {
    return this.ordersService.createReview(
      req.user.partnerId, lineId, body.rating, body.content, body.title,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Post('order-lines/:lineId/accept-delivery')
  acceptDelivery(
    @Request() req: any,
    @Param('lineId') lineId: string,
  ) {
    return this.ordersService.acceptDelivery(req.user.partnerId, lineId);
  }

  @UseGuards(JwtAuthGuard)
  @Post(':id/pay')
  simulatePayment(@Request() req: any, @Param('id') id: string) {
    return this.ordersService.simulatePayment(req.user.partnerId, id);
  }

  // --- MESSAGES ---

  @UseGuards(JwtAuthGuard)
  @Get('order-lines/:lineId/messages')
  getMessages(@Request() req: any, @Param('lineId') lineId: string) {
    return this.ordersService.getMessages(req.user.id, lineId);
  }

  @UseGuards(JwtAuthGuard)
  @Post('order-lines/:lineId/messages')
  sendMessage(@Request() req: any, @Param('lineId') lineId: string, @Body() body: { content: string }) {
    return this.ordersService.sendMessage(req.user.id, lineId, body.content);
  }
}
