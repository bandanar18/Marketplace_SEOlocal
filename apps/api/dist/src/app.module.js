"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const serve_static_1 = require("@nestjs/serve-static");
const path_1 = require("path");
const app_controller_1 = require("./app.controller");
const app_service_1 = require("./app.service");
const prisma_module_1 = require("./prisma/prisma.module");
const agencies_module_1 = require("./modules/agencies/agencies.module");
const catalog_module_1 = require("./modules/catalog/catalog.module");
const orders_module_1 = require("./modules/orders/orders.module");
const home_module_1 = require("./modules/home/home.module");
const auth_module_1 = require("./modules/auth/auth.module");
const admin_module_1 = require("./modules/admin/admin.module");
const agency_dashboard_module_1 = require("./modules/agency-dashboard/agency-dashboard.module");
const client_businesses_module_1 = require("./modules/client-businesses/client-businesses.module");
const notifications_module_1 = require("./common/notifications/notifications.module");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            serve_static_1.ServeStaticModule.forRoot({
                rootPath: (0, path_1.join)(__dirname, '..', '..', 'public'),
                serveRoot: '/public',
            }, {
                rootPath: (0, path_1.join)(process.cwd(), 'uploads'),
                serveRoot: '/uploads',
                serveStaticOptions: { index: false },
            }),
            prisma_module_1.PrismaModule,
            agencies_module_1.AgenciesModule,
            catalog_module_1.CatalogModule,
            orders_module_1.OrdersModule,
            home_module_1.HomeModule,
            auth_module_1.AuthModule,
            admin_module_1.AdminModule,
            agency_dashboard_module_1.AgencyDashboardModule,
            client_businesses_module_1.ClientBusinessesModule,
            notifications_module_1.NotificationsModule,
        ],
        controllers: [app_controller_1.AppController],
        providers: [app_service_1.AppService],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map