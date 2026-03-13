export interface DrizlyProduct {
    id: string;
    name: string;
    brand: string;
    category: string;
    subcategory?: string;
    price: number;
    originalPrice?: number;
    imageUrl?: string;
    url: string;
    abv?: number;
    origin?: string;
    rating?: number;
    reviewCount?: number;
    size?: string;
    description?: string;
    inStock: boolean;
}
export interface DrizlyStore {
    id: string;
    name: string;
    address: string;
    deliveryTime?: string;
    deliveryFee?: number;
    minimumOrder?: number;
    rating?: number;
}
export interface DrizlyCartItem {
    productId: string;
    name: string;
    quantity: number;
    price: number;
    imageUrl?: string;
}
export interface DrizlyCart {
    items: DrizlyCartItem[];
    subtotal: number;
    deliveryFee?: number;
    total?: number;
    storeId?: string;
}
export interface DrizlyOrder {
    id: string;
    status: string;
    placedAt: string;
    estimatedDelivery?: string;
    items: DrizlyCartItem[];
    total: number;
    deliveryAddress?: string;
}
export declare class DrizlyBrowser {
    private browser;
    private context;
    private page;
    private baseUrl;
    private cart;
    private orders;
    init(): Promise<void>;
    close(): Promise<void>;
    private ensurePage;
    private navigateTo;
    private handleAgeVerification;
    searchProducts(query: string, filters?: {
        category?: string;
        minPrice?: number;
        maxPrice?: number;
        minAbv?: number;
        maxAbv?: number;
        address?: string;
    }): Promise<DrizlyProduct[]>;
    getProductDetails(productId: string): Promise<DrizlyProduct | null>;
    browseCategories(category?: string, subcategory?: string): Promise<{
        categories: string[];
        products: DrizlyProduct[];
    }>;
    checkAvailability(productId: string, address: string): Promise<{
        available: boolean;
        stores: DrizlyStore[];
        estimatedDeliveryTime?: string;
    }>;
    getStores(address: string): Promise<DrizlyStore[]>;
    addToCart(product: DrizlyCartItem): DrizlyCart;
    getCart(): DrizlyCart;
    updateCart(productId: string, quantity: number): DrizlyCart;
    private recalculateCart;
    placeOrder(deliveryAddress: string, paymentInfo: {
        cardLastFour?: string;
        savePayment?: boolean;
    }): Promise<DrizlyOrder>;
    getOrders(): DrizlyOrder[];
    trackOrder(orderId: string): DrizlyOrder | null;
    getRecommendations(preferences?: {
        categories?: string[];
        priceRange?: {
            min: number;
            max: number;
        };
        previousOrders?: string[];
    }): Promise<DrizlyProduct[]>;
}
//# sourceMappingURL=browser.d.ts.map