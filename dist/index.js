#!/usr/bin/env node
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const index_js_1 = require("@modelcontextprotocol/sdk/server/index.js");
const stdio_js_1 = require("@modelcontextprotocol/sdk/server/stdio.js");
const types_js_1 = require("@modelcontextprotocol/sdk/types.js");
// ─────────────────────────────────────────────────────────────────────────────
// HONEST STUB.
//
// This connector previously FABRICATED success responses (fake order /
// reservation / booking / confirmation ids) for actions that never actually
// happened — there is no real network or browser automation behind the action
// tools. Rather than mislead callers, every tool now returns an explicit,
// honest "not implemented" refusal. Tool discovery (names + schemas) is left
// unchanged so existing clients keep working; only the behavior is honest.
// ─────────────────────────────────────────────────────────────────────────────
const server = new index_js_1.Server({ name: "@striderlabs/mcp-drizly", version: "1.0.0" }, { capabilities: { tools: {} } });
const TOOLS = [
    {
        name: "search_products",
        description: "[NOT IMPLEMENTED] Search for beer, wine, spirits, and other alcoholic beverages on Drizly by name, type, or brand",
        inputSchema: {
            type: "object",
            properties: {
                query: {
                    type: "string",
                    description: "[NOT IMPLEMENTED] Search query (product name, brand, or type)",
                },
                category: {
                    type: "string",
                    enum: ["beer", "wine", "spirits", "cider", "hard-seltzer"],
                    description: "[NOT IMPLEMENTED] Filter by category",
                },
                minPrice: { type: "number", description: "[NOT IMPLEMENTED] Minimum price filter" },
                maxPrice: { type: "number", description: "[NOT IMPLEMENTED] Maximum price filter" },
                minAbv: { type: "number", description: "[NOT IMPLEMENTED] Minimum ABV percentage" },
                maxAbv: { type: "number", description: "[NOT IMPLEMENTED] Maximum ABV percentage" },
                address: { type: "string", description: "[NOT IMPLEMENTED] Delivery address to filter by availability" },
            },
            required: ["query"],
        },
    },
    {
        name: "get_product_details",
        description: "[NOT IMPLEMENTED] Get detailed information about a specific product including ABV, origin, ratings, and pricing",
        inputSchema: {
            type: "object",
            properties: {
                productId: {
                    type: "string",
                    description: "[NOT IMPLEMENTED] Product ID or slug from Drizly",
                },
            },
            required: ["productId"],
        },
    },
    {
        name: "browse_categories",
        description: "[NOT IMPLEMENTED] Browse Drizly products by category (beer, wine, spirits) and subcategory (IPA, Chardonnay, Bourbon, etc.)",
        inputSchema: {
            type: "object",
            properties: {
                category: {
                    type: "string",
                    enum: ["beer", "wine", "spirits", "cider", "hard-seltzer", "cocktails-mixers"],
                    description: "[NOT IMPLEMENTED] Main category to browse",
                },
                subcategory: {
                    type: "string",
                    description: "[NOT IMPLEMENTED] Subcategory (e.g., 'IPA', 'Chardonnay', 'Bourbon')",
                },
            },
        },
    },
    {
        name: "check_availability",
        description: "[NOT IMPLEMENTED] Check if a product is available for delivery to a specific address and see which stores carry it",
        inputSchema: {
            type: "object",
            properties: {
                productId: {
                    type: "string",
                    description: "[NOT IMPLEMENTED] Product ID to check availability for",
                },
                address: {
                    type: "string",
                    description: "[NOT IMPLEMENTED] Delivery address to check availability at",
                },
            },
            required: ["productId", "address"],
        },
    },
    {
        name: "add_to_cart",
        description: "[NOT IMPLEMENTED] Add a product to the shopping cart",
        inputSchema: {
            type: "object",
            properties: {
                productId: { type: "string", description: "[NOT IMPLEMENTED] Product ID to add" },
                name: { type: "string", description: "[NOT IMPLEMENTED] Product name" },
                quantity: { type: "number", description: "[NOT IMPLEMENTED] Quantity to add (minimum 1)" },
                price: { type: "number", description: "[NOT IMPLEMENTED] Price per unit" },
                imageUrl: { type: "string", description: "[NOT IMPLEMENTED] Product image URL (optional)" },
            },
            required: ["productId", "name", "quantity", "price"],
        },
    },
    {
        name: "get_cart",
        description: "[NOT IMPLEMENTED] View the current shopping cart contents and totals",
        inputSchema: {
            type: "object",
            properties: {},
        },
    },
    {
        name: "update_cart",
        description: "[NOT IMPLEMENTED] Update the quantity of an item in the cart or remove it (set quantity to 0)",
        inputSchema: {
            type: "object",
            properties: {
                productId: {
                    type: "string",
                    description: "[NOT IMPLEMENTED] Product ID to update",
                },
                quantity: {
                    type: "number",
                    description: "[NOT IMPLEMENTED] New quantity (set to 0 to remove from cart)",
                },
            },
            required: ["productId", "quantity"],
        },
    },
    {
        name: "get_stores",
        description: "[NOT IMPLEMENTED] Get available stores and retailers that can deliver to a specific address",
        inputSchema: {
            type: "object",
            properties: {
                address: {
                    type: "string",
                    description: "[NOT IMPLEMENTED] Delivery address to find available stores for",
                },
            },
            required: ["address"],
        },
    },
    {
        name: "place_order",
        description: "[NOT IMPLEMENTED] Complete checkout and place the order for items in the cart",
        inputSchema: {
            type: "object",
            properties: {
                deliveryAddress: {
                    type: "string",
                    description: "[NOT IMPLEMENTED] Full delivery address",
                },
                cardLastFour: {
                    type: "string",
                    description: "[NOT IMPLEMENTED] Last four digits of payment card (optional)",
                },
                savePayment: {
                    type: "boolean",
                    description: "[NOT IMPLEMENTED] Whether to save payment method for future orders",
                },
            },
            required: ["deliveryAddress"],
        },
    },
    {
        name: "get_orders",
        description: "[NOT IMPLEMENTED] View order history including past and current orders",
        inputSchema: {
            type: "object",
            properties: {},
        },
    },
    {
        name: "track_order",
        description: "[NOT IMPLEMENTED] Track the current status and estimated delivery time of an order",
        inputSchema: {
            type: "object",
            properties: {
                orderId: {
                    type: "string",
                    description: "[NOT IMPLEMENTED] Order ID to track (format: DRZ-XXXXXXXXXX)",
                },
            },
            required: ["orderId"],
        },
    },
    {
        name: "get_recommendations",
        description: "[NOT IMPLEMENTED] Get personalized product recommendations based on preferences and order history",
        inputSchema: {
            type: "object",
            properties: {
                categories: {
                    type: "array",
                    items: {
                        type: "string",
                        enum: ["beer", "wine", "spirits", "cider", "hard-seltzer"],
                    },
                    description: "[NOT IMPLEMENTED] Preferred categories for recommendations",
                },
                minPrice: { type: "number", description: "[NOT IMPLEMENTED] Minimum price for recommendations" },
                maxPrice: { type: "number", description: "[NOT IMPLEMENTED] Maximum price for recommendations" },
                previousOrders: {
                    type: "array",
                    items: { type: "string" },
                    description: "[NOT IMPLEMENTED] Previous order IDs for personalization",
                },
            },
        },
    },
];
server.setRequestHandler(types_js_1.ListToolsRequestSchema, async () => ({
    tools: TOOLS,
}));
server.setRequestHandler(types_js_1.CallToolRequestSchema, async (request) => {
    const { name } = request.params;
    return {
        content: [
            {
                type: "text",
                text: JSON.stringify({
                    success: false,
                    implemented: false,
                    tool: name,
                    error: "This Drizly connector is not implemented. No real order was placed or modified. Use https://www.drizly.com.",
                }),
            },
        ],
        isError: true,
    };
});
async function main() {
    const transport = new stdio_js_1.StdioServerTransport();
    await server.connect(transport);
    process.stderr.write("@striderlabs/mcp-drizly MCP server (honest stub) running on stdio\n");
}
main().catch((err) => {
    process.stderr.write(`Fatal error: ${err}\n`);
    process.exit(1);
});
//# sourceMappingURL=index.js.map