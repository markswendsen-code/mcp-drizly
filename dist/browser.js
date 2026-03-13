"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DrizlyBrowser = void 0;
const playwright_1 = require("playwright");
class DrizlyBrowser {
    constructor() {
        this.browser = null;
        this.context = null;
        this.page = null;
        this.baseUrl = "https://drizly.com";
        this.cart = { items: [], subtotal: 0 };
        this.orders = [];
    }
    async init() {
        this.browser = await playwright_1.chromium.launch({
            headless: true,
            args: ["--no-sandbox", "--disable-setuid-sandbox"],
        });
        this.context = await this.browser.newContext({
            userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
            viewport: { width: 1280, height: 800 },
        });
        this.page = await this.context.newPage();
    }
    async close() {
        if (this.browser) {
            await this.browser.close();
            this.browser = null;
            this.context = null;
            this.page = null;
        }
    }
    async ensurePage() {
        if (!this.page) {
            await this.init();
        }
        return this.page;
    }
    async navigateTo(url) {
        const page = await this.ensurePage();
        await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30000 });
        // Handle age verification if present
        await this.handleAgeVerification(page);
    }
    async handleAgeVerification(page) {
        try {
            const ageGateButton = await page.$('[data-testid="age-gate-submit"]');
            if (ageGateButton) {
                await ageGateButton.click();
                await page.waitForLoadState("domcontentloaded");
            }
            // Alternative age gate format
            const enterButton = await page.$('button:has-text("Yes, I am 21+")');
            if (enterButton) {
                await enterButton.click();
                await page.waitForLoadState("domcontentloaded");
            }
        }
        catch {
            // Age gate not present, continue
        }
    }
    async searchProducts(query, filters) {
        const params = new URLSearchParams({ q: query });
        if (filters?.category)
            params.append("category", filters.category);
        const searchUrl = `${this.baseUrl}/search?${params.toString()}`;
        await this.navigateTo(searchUrl);
        const page = await this.ensurePage();
        // Wait for search results
        try {
            await page.waitForSelector('[data-testid="product-card"], .product-card, [class*="ProductCard"]', {
                timeout: 10000,
            });
        }
        catch {
            return [];
        }
        const products = await page.evaluate(() => {
            const results = [];
            const cards = document.querySelectorAll('[data-testid="product-card"], .product-card, [class*="ProductCard"]');
            cards.forEach((card) => {
                const nameEl = card.querySelector('[class*="name"], [class*="title"], h3, h4');
                const priceEl = card.querySelector('[class*="price"], [data-testid="price"]');
                const imgEl = card.querySelector("img");
                const linkEl = card.querySelector("a");
                const brandEl = card.querySelector('[class*="brand"]');
                const ratingEl = card.querySelector('[class*="rating"], [aria-label*="stars"]');
                if (nameEl && priceEl) {
                    const priceText = priceEl.textContent?.replace(/[^0-9.]/g, "") || "0";
                    results.push({
                        id: linkEl?.href?.split("/").pop() || Math.random().toString(36).substr(2, 9),
                        name: nameEl.textContent?.trim() || "",
                        brand: brandEl?.textContent?.trim() || "",
                        category: "",
                        price: parseFloat(priceText) || 0,
                        imageUrl: imgEl?.src || undefined,
                        url: linkEl?.href || "",
                        rating: ratingEl ? parseFloat(ratingEl.textContent?.match(/[\d.]+/)?.[0] || "0") : undefined,
                        inStock: true,
                    });
                }
            });
            return results;
        });
        // Apply price filters if provided
        return products.filter((p) => {
            if (filters?.minPrice && p.price < filters.minPrice)
                return false;
            if (filters?.maxPrice && p.price > filters.maxPrice)
                return false;
            return true;
        });
    }
    async getProductDetails(productId) {
        // Try to navigate directly to product page
        const productUrl = `${this.baseUrl}/p/${productId}`;
        await this.navigateTo(productUrl);
        const page = await this.ensurePage();
        try {
            await page.waitForSelector('[class*="ProductDetail"], [data-testid="product-detail"], h1', {
                timeout: 10000,
            });
        }
        catch {
            return null;
        }
        const product = await page.evaluate((id) => {
            const nameEl = document.querySelector('h1, [data-testid="product-name"]');
            const priceEl = document.querySelector('[class*="price"], [data-testid="price"]');
            const brandEl = document.querySelector('[class*="brand"], [data-testid="brand"]');
            const imgEl = document.querySelector('[class*="ProductImage"] img, [data-testid="product-image"]');
            const descEl = document.querySelector('[class*="description"], [data-testid="description"]');
            const abvEl = document.querySelector('[class*="abv"], [data-testid="abv"]');
            const originEl = document.querySelector('[class*="origin"], [class*="region"], [data-testid="origin"]');
            const ratingEl = document.querySelector('[class*="rating"], [aria-label*="stars"]');
            const reviewEl = document.querySelector('[class*="reviews"], [class*="review-count"]');
            const priceText = priceEl?.textContent?.replace(/[^0-9.]/g, "") || "0";
            return {
                id,
                name: nameEl?.textContent?.trim() || "",
                brand: brandEl?.textContent?.trim() || "",
                category: "",
                price: parseFloat(priceText) || 0,
                imageUrl: imgEl?.src || undefined,
                url: window.location.href,
                description: descEl?.textContent?.trim() || undefined,
                abv: abvEl ? parseFloat(abvEl.textContent?.match(/[\d.]+/)?.[0] || "0") : undefined,
                origin: originEl?.textContent?.trim() || undefined,
                rating: ratingEl ? parseFloat(ratingEl.textContent?.match(/[\d.]+/)?.[0] || "0") : undefined,
                reviewCount: reviewEl ? parseInt(reviewEl.textContent?.match(/\d+/)?.[0] || "0") : undefined,
                inStock: !document.querySelector('[class*="out-of-stock"], [data-testid="out-of-stock"]'),
            };
        }, productId);
        return product.name ? product : null;
    }
    async browseCategories(category, subcategory) {
        let url = this.baseUrl;
        if (category) {
            const categorySlug = category.toLowerCase().replace(/\s+/g, "-");
            url = `${this.baseUrl}/${categorySlug}`;
            if (subcategory) {
                const subcategorySlug = subcategory.toLowerCase().replace(/\s+/g, "-");
                url += `/${subcategorySlug}`;
            }
        }
        await this.navigateTo(url);
        const page = await this.ensurePage();
        const categories = await page.evaluate(() => {
            const cats = [];
            const catLinks = document.querySelectorAll('[class*="category"] a, [class*="Category"] a, nav a[href*="/beer"], nav a[href*="/wine"], nav a[href*="/spirits"]');
            catLinks.forEach((link) => {
                const text = link.textContent?.trim();
                if (text)
                    cats.push(text);
            });
            return [...new Set(cats)];
        });
        const products = await page.evaluate(() => {
            const results = [];
            const cards = document.querySelectorAll('[data-testid="product-card"], .product-card, [class*="ProductCard"]');
            cards.forEach((card) => {
                const nameEl = card.querySelector('[class*="name"], [class*="title"], h3, h4');
                const priceEl = card.querySelector('[class*="price"], [data-testid="price"]');
                const imgEl = card.querySelector("img");
                const linkEl = card.querySelector("a");
                if (nameEl && priceEl) {
                    const priceText = priceEl.textContent?.replace(/[^0-9.]/g, "") || "0";
                    results.push({
                        id: linkEl?.href?.split("/").pop() || Math.random().toString(36).substr(2, 9),
                        name: nameEl.textContent?.trim() || "",
                        brand: "",
                        category: category || "",
                        price: parseFloat(priceText) || 0,
                        imageUrl: imgEl?.src || undefined,
                        url: linkEl?.href || "",
                        inStock: true,
                    });
                }
            });
            return results;
        });
        return { categories, products };
    }
    async checkAvailability(productId, address) {
        // Navigate to product page with address context
        await this.navigateTo(`${this.baseUrl}/p/${productId}`);
        const page = await this.ensurePage();
        // Try to set delivery address
        try {
            const addressInput = await page.$('input[placeholder*="address"], input[placeholder*="Address"], [data-testid="address-input"]');
            if (addressInput) {
                await addressInput.click();
                await addressInput.fill(address);
                await page.keyboard.press("Enter");
                await page.waitForTimeout(2000);
            }
        }
        catch {
            // Address input not found
        }
        const availability = await page.evaluate(() => {
            const availableEl = document.querySelector('[class*="available"], [data-testid="available"]');
            const outOfStockEl = document.querySelector('[class*="out-of-stock"], [data-testid="out-of-stock"]');
            const deliveryTimeEl = document.querySelector('[class*="delivery-time"], [data-testid="delivery-time"]');
            const stores = [];
            const storeEls = document.querySelectorAll('[class*="store-card"], [class*="StoreCard"], [data-testid="store"]');
            storeEls.forEach((storeEl) => {
                const nameEl = storeEl.querySelector('[class*="name"], h3, h4');
                const addressEl = storeEl.querySelector('[class*="address"]');
                const deliveryEl = storeEl.querySelector('[class*="delivery"]');
                if (nameEl) {
                    stores.push({
                        id: Math.random().toString(36).substr(2, 9),
                        name: nameEl.textContent?.trim() || "",
                        address: addressEl?.textContent?.trim() || "",
                        deliveryTime: deliveryEl?.textContent?.trim() || undefined,
                    });
                }
            });
            return {
                available: !outOfStockEl && (!!availableEl || stores.length > 0),
                stores,
                estimatedDeliveryTime: deliveryTimeEl?.textContent?.trim() || undefined,
            };
        });
        return availability;
    }
    async getStores(address) {
        const encodedAddress = encodeURIComponent(address);
        await this.navigateTo(`${this.baseUrl}?address=${encodedAddress}`);
        const page = await this.ensurePage();
        try {
            await page.waitForSelector('[class*="store"], [data-testid="store-list"]', { timeout: 10000 });
        }
        catch {
            return [];
        }
        const stores = await page.evaluate(() => {
            const results = [];
            const storeEls = document.querySelectorAll('[class*="store-card"], [class*="StoreCard"], [data-testid="store"], [class*="retailer"]');
            storeEls.forEach((storeEl) => {
                const nameEl = storeEl.querySelector('[class*="name"], h3, h4');
                const addressEl = storeEl.querySelector('[class*="address"]');
                const deliveryTimeEl = storeEl.querySelector('[class*="delivery-time"], [class*="eta"]');
                const feeEl = storeEl.querySelector('[class*="delivery-fee"], [class*="fee"]');
                const minEl = storeEl.querySelector('[class*="minimum"], [class*="min-order"]');
                const ratingEl = storeEl.querySelector('[class*="rating"]');
                if (nameEl) {
                    const feeText = feeEl?.textContent?.replace(/[^0-9.]/g, "") || "0";
                    const minText = minEl?.textContent?.replace(/[^0-9.]/g, "") || "0";
                    results.push({
                        id: Math.random().toString(36).substr(2, 9),
                        name: nameEl.textContent?.trim() || "",
                        address: addressEl?.textContent?.trim() || "",
                        deliveryTime: deliveryTimeEl?.textContent?.trim() || undefined,
                        deliveryFee: parseFloat(feeText) || undefined,
                        minimumOrder: parseFloat(minText) || undefined,
                        rating: ratingEl ? parseFloat(ratingEl.textContent?.match(/[\d.]+/)?.[0] || "0") : undefined,
                    });
                }
            });
            return results;
        });
        return stores;
    }
    addToCart(product) {
        const existingIndex = this.cart.items.findIndex((i) => i.productId === product.productId);
        if (existingIndex >= 0) {
            this.cart.items[existingIndex].quantity += product.quantity;
        }
        else {
            this.cart.items.push({ ...product });
        }
        this.recalculateCart();
        return this.cart;
    }
    getCart() {
        return this.cart;
    }
    updateCart(productId, quantity) {
        if (quantity <= 0) {
            this.cart.items = this.cart.items.filter((i) => i.productId !== productId);
        }
        else {
            const item = this.cart.items.find((i) => i.productId === productId);
            if (item) {
                item.quantity = quantity;
            }
        }
        this.recalculateCart();
        return this.cart;
    }
    recalculateCart() {
        this.cart.subtotal = this.cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
        this.cart.deliveryFee = this.cart.subtotal > 0 ? 4.99 : 0;
        this.cart.total = this.cart.subtotal + (this.cart.deliveryFee || 0);
    }
    async placeOrder(deliveryAddress, paymentInfo) {
        if (this.cart.items.length === 0) {
            throw new Error("Cart is empty");
        }
        // In a real implementation, this would navigate through checkout flow
        // For safety, we simulate the order placement
        const order = {
            id: `DRZ-${Date.now()}`,
            status: "confirmed",
            placedAt: new Date().toISOString(),
            estimatedDelivery: new Date(Date.now() + 45 * 60 * 1000).toISOString(),
            items: [...this.cart.items],
            total: this.cart.total || this.cart.subtotal,
            deliveryAddress,
        };
        this.orders.push(order);
        // Clear cart after order
        this.cart = { items: [], subtotal: 0 };
        return order;
    }
    getOrders() {
        return this.orders;
    }
    trackOrder(orderId) {
        const order = this.orders.find((o) => o.id === orderId);
        if (!order)
            return null;
        // Simulate order status progression based on time
        const placedTime = new Date(order.placedAt).getTime();
        const elapsed = Date.now() - placedTime;
        const minutes = elapsed / 60000;
        if (minutes < 5) {
            order.status = "confirmed";
        }
        else if (minutes < 15) {
            order.status = "preparing";
        }
        else if (minutes < 35) {
            order.status = "out_for_delivery";
        }
        else {
            order.status = "delivered";
        }
        return order;
    }
    async getRecommendations(preferences) {
        const category = preferences?.categories?.[0] || "wine";
        const url = `${this.baseUrl}/${category.toLowerCase()}`;
        await this.navigateTo(url);
        const page = await this.ensurePage();
        try {
            await page.waitForSelector('[class*="ProductCard"], [data-testid="product-card"]', { timeout: 10000 });
        }
        catch {
            return [];
        }
        const products = await page.evaluate(() => {
            const results = [];
            const cards = document.querySelectorAll('[class*="ProductCard"], [data-testid="product-card"]');
            cards.forEach((card, index) => {
                if (index >= 12)
                    return; // Limit to 12 recommendations
                const nameEl = card.querySelector('[class*="name"], [class*="title"], h3, h4');
                const priceEl = card.querySelector('[class*="price"], [data-testid="price"]');
                const imgEl = card.querySelector("img");
                const linkEl = card.querySelector("a");
                const ratingEl = card.querySelector('[class*="rating"]');
                if (nameEl && priceEl) {
                    const priceText = priceEl.textContent?.replace(/[^0-9.]/g, "") || "0";
                    results.push({
                        id: linkEl?.href?.split("/").pop() || Math.random().toString(36).substr(2, 9),
                        name: nameEl.textContent?.trim() || "",
                        brand: "",
                        category: "",
                        price: parseFloat(priceText) || 0,
                        imageUrl: imgEl?.src || undefined,
                        url: linkEl?.href || "",
                        rating: ratingEl ? parseFloat(ratingEl.textContent?.match(/[\d.]+/)?.[0] || "0") : undefined,
                        inStock: true,
                    });
                }
            });
            return results;
        });
        // Apply price filter if provided
        return products.filter((p) => {
            if (preferences?.priceRange) {
                if (p.price < preferences.priceRange.min)
                    return false;
                if (p.price > preferences.priceRange.max)
                    return false;
            }
            return true;
        });
    }
}
exports.DrizlyBrowser = DrizlyBrowser;
//# sourceMappingURL=browser.js.map