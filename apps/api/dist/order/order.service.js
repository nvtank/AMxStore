"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrderService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const order_schema_1 = require("../schemas/order.schema");
const order_item_schema_1 = require("../schemas/order-item.schema");
const cart_service_1 = require("../cart/cart.service");
let OrderService = class OrderService {
    orderModel;
    orderItemModel;
    cartService;
    constructor(orderModel, orderItemModel, cartService) {
        this.orderModel = orderModel;
        this.orderItemModel = orderItemModel;
        this.cartService = cartService;
    }
    async checkout(userId) {
        const cart = await this.cartService.getCart(userId);
        if (!cart.items || cart.items.length === 0) {
            throw new common_1.BadRequestException('Giỏ hàng trống!');
        }
        let totalAmount = 0;
        const itemsData = cart.items.map(item => {
            const product = item.product;
            totalAmount += product.price * item.quantity;
            return {
                product: product._id,
                quantity: item.quantity,
                price: product.price,
            };
        });
        const order = new this.orderModel({
            user: userId,
            total_amount: totalAmount,
            status: 'PENDING',
        });
        const savedOrder = await order.save();
        for (const item of itemsData) {
            await new this.orderItemModel({
                order: savedOrder._id,
                ...item,
            }).save();
        }
        cart.items = [];
        await cart.save();
        return savedOrder;
    }
    async getUserOrders(userId) {
        const orders = await this.orderModel.find({ user: userId }).sort({ createdAt: -1 }).lean();
        return Promise.all(orders.map(async (order) => {
            const items = await this.orderItemModel.find({ order: order._id }).populate('product').lean();
            return { ...order, items };
        }));
    }
    async getAllOrders() {
        const orders = await this.orderModel.find().populate('user', 'name email').sort({ createdAt: -1 }).lean();
        return Promise.all(orders.map(async (order) => {
            const items = await this.orderItemModel.find({ order: order._id }).populate('product').lean();
            return { ...order, items };
        }));
    }
    async updateOrderStatus(orderId, status) {
        return this.orderModel.findByIdAndUpdate(orderId, { status }, { new: true });
    }
};
exports.OrderService = OrderService;
exports.OrderService = OrderService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(order_schema_1.Order.name)),
    __param(1, (0, mongoose_1.InjectModel)(order_item_schema_1.OrderItem.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        cart_service_1.CartService])
], OrderService);
//# sourceMappingURL=order.service.js.map