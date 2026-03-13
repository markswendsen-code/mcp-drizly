#!/usr/bin/env node
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const index_js_1 = require("@modelcontextprotocol/sdk/server/index.js");
const stdio_js_1 = require("@modelcontextprotocol/sdk/server/stdio.js");
const types_js_1 = require("@modelcontextprotocol/sdk/types.js");
const zod_1 = require("zod");
const browser_js_1 = require("./browser.js");
const drizly = new browser_js_1.DrizlyBrowser();
const server = new index_js_1.Server({
    name: "@striderlabs/mcp-drizly",
    version: "1.0.0",
}, {
    capabilities: {
        tools: {},
    },
});
// Tool schemas
const SearchProductsSchema = zod_1.z.object({
    query: zod_1.z.string().describe("Search query (product name, brand, or type)"),
    category: zod_1.z.string().optional().describe("Filter by category (beer, wine, spirits, cider)"),
    minPrice: zod_1.z.number().optional().describe("Minimum price filter"),
    maxPrice: zod_1.z.number().optional().describe("Maximum price filter"),
    minAbv: zod_1.z.number().optional().describe("Minimum ABV percentage"),
    maxAbv: zod_1.z.number().optional().describe("Maximum ABV percentage"),
    address: zod_1.z.string().optional().describe("Delivery address to filter by availability"),
});
const GetProductDetailsSchema = zod_1.z.object({
    productId: zod_1.z.string().describe("Product ID or slug from Drizly"),
});
const BrowseCategoriesSchema = zod_1.z.object({
    category: zod_1.z
        .enum(["beer", "wine", "spirits", "cider", "hard-seltzer", "cocktails-mixers"])
        .optional()
        .describe("Main category to browse"),
    subcategory: zod_1.z.string().optional().describe("Subcategory (e.g., 'IPA', 'Chardonnay', 'Bourbon')"),
});
const CheckAvailabilitySchema = zod_1.z.object({
    productId: zod_1.z.string().describe("Product ID to check availability for"),
    address: zod_1.z.string().describe("Delivery address to check availability at"),
});
const AddToCartSchema = zod_1.z.object({
    productId: zod_1.z.string().describe("Product ID to add to cart"),
    name: zod_1.z.string().describe("Product name"),
    quantity: zod_1.z.number().int().min(1).describe("Quantity to add"),
    price: zod_1.z.number().describe("Price per unit"),
    imageUrl: zod_1.z.string().optional().describe("Product image URL"),
});
const UpdateCartSchema = zod_1.z.object({
    productId: zod_1.z.string().describe("Product ID to update"),
    quantity: zod_1.z.number().int().min(0).describe("New quantity (0 to remove)"),
});
const GetStoresSchema = zod_1.z.object({
    address: zod_1.z.string().describe("Delivery address to find stores for"),
});
const PlaceOrderSchema = zod_1.z.object({
    deliveryAddress: zod_1.z.string().describe("Full delivery address"),
    cardLastFour: zod_1.z.string().optional().describe("Last four digits of payment card"),
    savePayment: zod_1.z.boolean().optional().describe("Whether to save payment method"),
});
const TrackOrderSchema = zod_1.z.object({
    orderId: zod_1.z.string().describe("Order ID to track (e.g., DRZ-1234567890)"),
});
const GetRecommendationsSchema = zod_1.z.object({
    categories: zod_1.z
        .array(zod_1.z.enum(["beer", "wine", "spirits", "cider", "hard-seltzer"]))
        .optional()
        .describe("Preferred categories for recommendations"),
    minPrice: zod_1.z.number().optional().describe("Minimum price for recommendations"),
    maxPrice: zod_1.z.number().optional().describe("Maximum price for recommendations"),
    previousOrders: zod_1.z.array(zod_1.z.string()).optional().describe("Previous order IDs for personalization"),
});
// List tools handler
server.setRequestHandler(types_js_1.ListToolsRequestSchema, async () => {
    return {
        tools: [
            {
                name: "search_products",
                description: "Search for beer, wine, spirits, and other alcoholic beverages on Drizly by name, type, or brand",
                inputSchema: {
                    type: "object",
                    properties: {
                        query: {
                            type: "string",
                            description: "Search query (product name, brand, or type)",
                        },
                        category: {
                            type: "string",
                            enum: ["beer", "wine", "spirits", "cider", "hard-seltzer"],
                            description: "Filter by category",
                        },
                        minPrice: { type: "number", description: "Minimum price filter" },
                        maxPrice: { type: "number", description: "Maximum price filter" },
                        minAbv: { type: "number", description: "Minimum ABV percentage" },
                        maxAbv: { type: "number", description: "Maximum ABV percentage" },
                        address: { type: "string", description: "Delivery address to filter by availability" },
                    },
                    required: ["query"],
                },
            },
            {
                name: "get_product_details",
                description: "Get detailed information about a specific product including ABV, origin, ratings, and pricing",
                inputSchema: {
                    type: "object",
                    properties: {
                        productId: {
                            type: "string",
                            description: "Product ID or slug from Drizly",
                        },
                    },
                    required: ["productId"],
                },
            },
            {
                name: "browse_categories",
                description: "Browse Drizly products by category (beer, wine, spirits) and subcategory (IPA, Chardonnay, Bourbon, etc.)",
                inputSchema: {
                    type: "object",
                    properties: {
                        category: {
                            type: "string",
                            enum: ["beer", "wine", "spirits", "cider", "hard-seltzer", "cocktails-mixers"],
                            description: "Main category to browse",
                        },
                        subcategory: {
                            type: "string",
                            description: "Subcategory (e.g., 'IPA', 'Chardonnay', 'Bourbon')",
                        },
                    },
                },
            },
            {
                name: "check_availability",
                description: "Check if a product is available for delivery to a specific address and see which stores carry it",
                inputSchema: {
                    type: "object",
                    properties: {
                        productId: {
                            type: "string",
                            description: "Product ID to check availability for",
                        },
                        address: {
                            type: "string",
                            description: "Delivery address to check availability at",
                        },
                    },
                    required: ["productId", "address"],
                },
            },
            {
                name: "add_to_cart",
                description: "Add a product to the shopping cart",
                inputSchema: {
                    type: "object",
                    properties: {
                        productId: { type: "string", description: "Product ID to add" },
                        name: { type: "string", description: "Product name" },
                        quantity: { type: "number", description: "Quantity to add (minimum 1)" },
                        price: { type: "number", description: "Price per unit" },
                        imageUrl: { type: "string", description: "Product image URL (optional)" },
                    },
                    required: ["productId", "name", "quantity", "price"],
                },
            },
            {
                name: "get_cart",
                description: "View the current shopping cart contents and totals",
                inputSchema: {
                    type: "object",
                    properties: {},
                },
            },
            {
                name: "update_cart",
                description: "Update the quantity of an item in the cart or remove it (set quantity to 0)",
                inputSchema: {
                    type: "object",
                    properties: {
                        productId: {
                            type: "string",
                            description: "Product ID to update",
                        },
                        quantity: {
                            type: "number",
                            description: "New quantity (set to 0 to remove from cart)",
                        },
                    },
                    required: ["productId", "quantity"],
                },
            },
            {
                name: "get_stores",
                description: "Get available stores and retailers that can deliver to a specific address",
                inputSchema: {
                    type: "object",
                    properties: {
                        address: {
                            type: "string",
                            description: "Delivery address to find available stores for",
                        },
                    },
                    required: ["address"],
                },
            },
            {
                name: "place_order",
                description: "Complete checkout and place the order for items in the cart",
                inputSchema: {
                    type: "object",
                    properties: {
                        deliveryAddress: {
                            type: "string",
                            description: "Full delivery address",
                        },
                        cardLastFour: {
                            type: "string",
                            description: "Last four digits of payment card (optional)",
                        },
                        savePayment: {
                            type: "boolean",
                            description: "Whether to save payment method for future orders",
                        },
                    },
                    required: ["deliveryAddress"],
                },
            },
            {
                name: "get_orders",
                description: "View order history including past and current orders",
                inputSchema: {
                    type: "object",
                    properties: {},
                },
            },
            {
                name: "track_order",
                description: "Track the current status and estimated delivery time of an order",
                inputSchema: {
                    type: "object",
                    properties: {
                        orderId: {
                            type: "string",
                            description: "Order ID to track (format: DRZ-XXXXXXXXXX)",
                        },
                    },
                    required: ["orderId"],
                },
            },
            {
                name: "get_recommendations",
                description: "Get personalized product recommendations based on preferences and order history",
                inputSchema: {
                    type: "object",
                    properties: {
                        categories: {
                            type: "array",
                            items: {
                                type: "string",
                                enum: ["beer", "wine", "spirits", "cider", "hard-seltzer"],
                            },
                            description: "Preferred categories for recommendations",
                        },
                        minPrice: { type: "number", description: "Minimum price for recommendations" },
                        maxPrice: { type: "number", description: "Maximum price for recommendations" },
                        previousOrders: {
                            type: "array",
                            items: { type: "string" },
                            description: "Previous order IDs for personalization",
                        },
                    },
                },
            },
        ],
    };
});
// Call tool handler
server.setRequestHandler(types_js_1.CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;
    try {
        switch (name) {
            case "search_products": {
                const params = SearchProductsSchema.parse(args);
                const products = await drizly.searchProducts(params.query, {
                    category: params.category,
                    minPrice: params.minPrice,
                    maxPrice: params.maxPrice,
                    minAbv: params.minAbv,
                    maxAbv: params.maxAbv,
                    address: params.address,
                });
                return {
                    content: [
                        {
                            type: "text",
                            text: JSON.stringify({
                                query: params.query,
                                resultCount: products.length,
                                products: products.slice(0, 20),
                            }, null, 2),
                        },
                    ],
                };
            }
            case "get_product_details": {
                const params = GetProductDetailsSchema.parse(args);
                const product = await drizly.getProductDetails(params.productId);
                if (!product) {
                    return {
                        content: [
                            {
                                type: "text",
                                text: JSON.stringify({ error: `Product '${params.productId}' not found` }, null, 2),
                            },
                        ],
                    };
                }
                return {
                    content: [
                        {
                            type: "text",
                            text: JSON.stringify(product, null, 2),
                        },
                    ],
                };
            }
            case "browse_categories": {
                const params = BrowseCategoriesSchema.parse(args);
                const result = await drizly.browseCategories(params.category, params.subcategory);
                return {
                    content: [
                        {
                            type: "text",
                            text: JSON.stringify({
                                category: params.category || "all",
                                subcategory: params.subcategory,
                                availableCategories: result.categories,
                                productCount: result.products.length,
                                products: result.products.slice(0, 20),
                            }, null, 2),
                        },
                    ],
                };
            }
            case "check_availability": {
                const params = CheckAvailabilitySchema.parse(args);
                const availability = await drizly.checkAvailability(params.productId, params.address);
                return {
                    content: [
                        {
                            type: "text",
                            text: JSON.stringify({
                                productId: params.productId,
                                address: params.address,
                                ...availability,
                            }, null, 2),
                        },
                    ],
                };
            }
            case "add_to_cart": {
                const params = AddToCartSchema.parse(args);
                const cartItem = {
                    productId: params.productId,
                    name: params.name,
                    quantity: params.quantity,
                    price: params.price,
                    imageUrl: params.imageUrl,
                };
                const cart = drizly.addToCart(cartItem);
                return {
                    content: [
                        {
                            type: "text",
                            text: JSON.stringify({
                                message: `Added ${params.quantity}x ${params.name} to cart`,
                                cart,
                            }, null, 2),
                        },
                    ],
                };
            }
            case "get_cart": {
                const cart = drizly.getCart();
                return {
                    content: [
                        {
                            type: "text",
                            text: JSON.stringify({
                                itemCount: cart.items.length,
                                cart,
                            }, null, 2),
                        },
                    ],
                };
            }
            case "update_cart": {
                const params = UpdateCartSchema.parse(args);
                const cart = drizly.updateCart(params.productId, params.quantity);
                const message = params.quantity === 0
                    ? `Removed product ${params.productId} from cart`
                    : `Updated product ${params.productId} quantity to ${params.quantity}`;
                return {
                    content: [
                        {
                            type: "text",
                            text: JSON.stringify({ message, cart }, null, 2),
                        },
                    ],
                };
            }
            case "get_stores": {
                const params = GetStoresSchema.parse(args);
                const stores = await drizly.getStores(params.address);
                return {
                    content: [
                        {
                            type: "text",
                            text: JSON.stringify({
                                address: params.address,
                                storeCount: stores.length,
                                stores,
                            }, null, 2),
                        },
                    ],
                };
            }
            case "place_order": {
                const params = PlaceOrderSchema.parse(args);
                const order = await drizly.placeOrder(params.deliveryAddress, {
                    cardLastFour: params.cardLastFour,
                    savePayment: params.savePayment,
                });
                return {
                    content: [
                        {
                            type: "text",
                            text: JSON.stringify({
                                message: "Order placed successfully!",
                                order,
                            }, null, 2),
                        },
                    ],
                };
            }
            case "get_orders": {
                const orders = drizly.getOrders();
                return {
                    content: [
                        {
                            type: "text",
                            text: JSON.stringify({
                                orderCount: orders.length,
                                orders,
                            }, null, 2),
                        },
                    ],
                };
            }
            case "track_order": {
                const params = TrackOrderSchema.parse(args);
                const order = drizly.trackOrder(params.orderId);
                if (!order) {
                    return {
                        content: [
                            {
                                type: "text",
                                text: JSON.stringify({ error: `Order '${params.orderId}' not found` }, null, 2),
                            },
                        ],
                    };
                }
                const statusMessages = {
                    confirmed: "Your order has been confirmed and is being processed",
                    preparing: "The store is preparing your order",
                    out_for_delivery: "Your order is on its way!",
                    delivered: "Your order has been delivered",
                };
                return {
                    content: [
                        {
                            type: "text",
                            text: JSON.stringify({
                                orderId: order.id,
                                status: order.status,
                                statusMessage: statusMessages[order.status] || order.status,
                                estimatedDelivery: order.estimatedDelivery,
                                order,
                            }, null, 2),
                        },
                    ],
                };
            }
            case "get_recommendations": {
                const params = GetRecommendationsSchema.parse(args);
                const recommendations = await drizly.getRecommendations({
                    categories: params.categories,
                    priceRange: params.minPrice !== undefined && params.maxPrice !== undefined
                        ? { min: params.minPrice, max: params.maxPrice }
                        : undefined,
                    previousOrders: params.previousOrders,
                });
                return {
                    content: [
                        {
                            type: "text",
                            text: JSON.stringify({
                                preferences: {
                                    categories: params.categories,
                                    priceRange: params.minPrice && params.maxPrice
                                        ? { min: params.minPrice, max: params.maxPrice }
                                        : undefined,
                                },
                                recommendationCount: recommendations.length,
                                recommendations,
                            }, null, 2),
                        },
                    ],
                };
            }
            default:
                throw new types_js_1.McpError(types_js_1.ErrorCode.MethodNotFound, `Unknown tool: ${name}`);
        }
    }
    catch (error) {
        if (error instanceof types_js_1.McpError)
            throw error;
        const errorMessage = error instanceof Error ? error.message : String(error);
        throw new types_js_1.McpError(types_js_1.ErrorCode.InternalError, `Tool execution failed: ${errorMessage}`);
    }
});
// Graceful shutdown
process.on("SIGINT", async () => {
    await drizly.close();
    process.exit(0);
});
process.on("SIGTERM", async () => {
    await drizly.close();
    process.exit(0);
});
// Start server
async function main() {
    const transport = new stdio_js_1.StdioServerTransport();
    await server.connect(transport);
    console.error("Drizly MCP server running on stdio");
}
main().catch((error) => {
    console.error("Fatal error:", error);
    process.exit(1);
});
//# sourceMappingURL=index.js.map