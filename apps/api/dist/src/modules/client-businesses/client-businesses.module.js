"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ClientBusinessesModule = void 0;
const common_1 = require("@nestjs/common");
const client_businesses_controller_1 = require("./client-businesses.controller");
const client_businesses_service_1 = require("./client-businesses.service");
let ClientBusinessesModule = class ClientBusinessesModule {
};
exports.ClientBusinessesModule = ClientBusinessesModule;
exports.ClientBusinessesModule = ClientBusinessesModule = __decorate([
    (0, common_1.Module)({
        controllers: [client_businesses_controller_1.ClientBusinessesController],
        providers: [client_businesses_service_1.ClientBusinessesService],
    })
], ClientBusinessesModule);
//# sourceMappingURL=client-businesses.module.js.map