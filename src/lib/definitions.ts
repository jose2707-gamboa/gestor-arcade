// Data model types
export type Station = {
    id: string;
    name: string;
    type: 'xbox_s' | 'xbox_x' | 'pc';
    active: boolean;
};

export type Product = {
    id: string;
    name: string;
    kind: 'time' | 'snack' | 'drink';
    price: number;
    active: boolean;
};

export type Promotion = {
    id: string;
    name: string;
    type: 'two_for_one';
    applies_to_kind: Array<Product['kind']>;
    days_of_week: number[]; // ISO 1=Monday,…7=Sunday
    active: boolean;
};

export type SessionItem = {
    id: string;
    product_id: string;
    product_name: string;
    kind: Product['kind'];
    qty: number;
    unit_price: number;
    subtotal: number;
    applied_discount: number;
    total: number;
};

export type Session = {
    id: string;
    station_id: string;
    station_name?: string; // Denormalized
    customer: string;
    started_at: Date;
    ended_at: Date | null;
    status: 'ACTIVE' | 'CLOSED';
    items: SessionItem[];
    total_time_amount: number;
    total_consumption_amount: number;
    discount_amount: number;
    total_payable: number;
};

export type DailyReport = {
    date: string; // YYYY-MM-DD
    total_revenue: number;
    top_selling_products: { product_id: string, product_name: string, quantity: number }[];
};

// --- MOCK DATABASE ---
let stations: Station[] = [
    { id: 'station-1', name: 'Xbox S #1', type: 'xbox_s', active: true },
    { id: 'station-2', name: 'Xbox S #2', type: 'xbox_s', active: true },
    { id: 'station-3', name: 'Xbox X #1', type: 'xbox_x', active: true },
    { id: 'station-4', name: 'PC Gamer #1', type: 'pc', active: true },
    { id: 'station-5', name: 'PC Gamer #2', type: 'pc', active: false },
];

let products: Product[] = [
    { id: 'prod-1', name: '1 hora Xbox', kind: 'time', price: 5, active: true },
    { id: 'prod-2', name: '1 hora PC', kind: 'time', price: 7, active: true },
    { id: 'prod-3', name: 'Refresco Lata', kind: 'drink', price: 1.5, active: true },
    { id: 'prod-4', name: 'Papas Fritas', kind: 'snack', price: 2, active: true },
    { id: 'prod-5', name: 'Agua Botella', kind: 'drink', price: 1, active: true },
];

let promotions: Promotion[] = [
    { id: 'promo-1', name: '2x1 tiempo Martes/Jueves', type: 'two_for_one', applies_to_kind: ['time'], days_of_week: [2, 4], active: true }
];

let sessions: Session[] = [
    {
        id: 'session-1',
        station_id: 'station-1',
        customer: 'Juan Perez',
        started_at: new Date(Date.now() - 3600 * 1000 * 2), // 2 hours ago
        ended_at: null,
        status: 'ACTIVE',
        items: [],
        total_time_amount: 0,
        total_consumption_amount: 0,
        discount_amount: 0,
        total_payable: 0,
    },
    {
        id: 'session-2',
        station_id: 'station-3',
        customer: 'Ana Garcia',
        started_at: new Date(Date.now() - 3600 * 1000), // 1 hour ago
        ended_at: null,
        status: 'ACTIVE',
        items: [],
        total_time_amount: 0,
        total_consumption_amount: 0,
        discount_amount: 0,
        total_payable: 0,
    },
    {
        id: 'session-3',
        station_id: 'station-4',
        customer: 'Carlos Lopez',
        started_at: new Date(new Date().setDate(new Date().getDate() - 1)), // Yesterday
        ended_at: new Date(new Date().setDate(new Date().getDate() - 1) + 3600*1000),
        status: 'CLOSED',
        items: [],
        total_time_amount: 7,
        total_consumption_amount: 3.5,
        discount_amount: 0,
        total_payable: 10.5,
    },
];

let dailyReports: DailyReport[] = [
    { date: new Date(new Date().setDate(new Date().getDate() - 1)).toISOString().split('T')[0], total_revenue: 10.5, top_selling_products: [] }
];


// --- Helper Functions ---
const generateId = (prefix: string) => `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

const isPromotionActive = (promoType: 'two_for_one'): Promotion | undefined => {
    const promo = promotions.find(p => p.type === promoType && p.active);
    if (!promo) return undefined;

    const today = new Date().getDay(); // Sunday is 0, Monday is 1...
    const isoToday = today === 0 ? 7 : today;
    if (promo.days_of_week.includes(isoToday)) {
        return promo;
    }
    return undefined;
};


const recalculateSessionTotals = (session: Session) => {
    let total_time = 0;
    let total_consumption = 0;
    let total_discount = 0;

    const twoForOnePromo = isPromotionActive('two_for_one');
    
    session.items.forEach(item => {
        // Recalculate item totals first
        item.subtotal = item.qty * item.unit_price;
        item.applied_discount = 0;

        if (twoForOnePromo && twoForOnePromo.applies_to_kind.includes(item.kind)) {
            const discountQty = Math.floor(item.qty / 2);
            item.applied_discount = discountQty * item.unit_price;
        }

        item.total = item.subtotal - item.applied_discount;
        
        // Aggregate session totals
        if (item.kind === 'time') {
            total_time += item.total;
        } else {
            total_consumption += item.total;
        }
        total_discount += item.applied_discount;
    });

    session.total_time_amount = total_time;
    session.total_consumption_amount = total_consumption;
    session.discount_amount = total_discount;
    session.total_payable = total_time + total_consumption;
};

// --- DATA ACCESS / REPOSITORY FUNCTIONS ---

// Sessions
export const getSessions = () => sessions.map(s => ({...s, station_name: stations.find(st => st.id === s.station_id)?.name})).sort((a, b) => b.started_at.getTime() - a.started_at.getTime());
export const getSessionById = (id: string) => {
    const session = sessions.find(s => s.id === id);
    if (!session) return undefined;
    return {...session, station_name: stations.find(st => st.id === session.station_id)?.name };
};

export const createSession = (data: { station_id: string; customer?: string }) => {
    const newSession: Session = {
        id: generateId('session'),
        station_id: data.station_id,
        customer: data.customer || 'Invitado',
        started_at: new Date(),
        ended_at: null,
        status: 'ACTIVE',
        items: [],
        total_time_amount: 0,
        total_consumption_amount: 0,
        discount_amount: 0,
        total_payable: 0,
    };
    sessions.push(newSession);
    return newSession;
};

export const closeSession = (sessionId: string) => {
    const session = sessions.find(s => s.id === sessionId);
    if (!session || session.status === 'CLOSED') throw new Error("Sesión no encontrada o ya cerrada");

    recalculateSessionTotals(session);
    session.status = 'CLOSED';
    session.ended_at = new Date();

    // Trigger daily report update
    updateDailyReport(session);

    return session;
};

export const deleteSession = (sessionId: string) => {
    sessions = sessions.filter(s => s.id !== sessionId);
};

// Session Items
export const addSessionItem = (sessionId: string, productId: string, quantity: number) => {
    const session = sessions.find(s => s.id === sessionId);
    const product = products.find(p => p.id === productId);
    if (!session || !product) throw new Error("Sesión o Producto no encontrado");

    const existingItem = session.items.find(item => item.product_id === productId);
    if (existingItem) {
        existingItem.qty += quantity;
    } else {
        const newItem: SessionItem = {
            id: generateId('item'),
            product_id: product.id,
            product_name: product.name,
            kind: product.kind,
            qty: quantity,
            unit_price: product.price,
            subtotal: 0, // will be calculated
            applied_discount: 0, // will be calculated
            total: 0, // will be calculated
        };
        session.items.push(newItem);
    }
    recalculateSessionTotals(session);
};

export const updateSessionItem = (sessionId: string, itemId: string, newQuantity: number) => {
    const session = sessions.find(s => s.id === sessionId);
    if (!session) throw new Error("Sesión no encontrada");
    const item = session.items.find(i => i.id === itemId);
    if (!item) throw new Error("Artículo no encontrado");

    item.qty = newQuantity;
    recalculateSessionTotals(session);
};

export const removeSessionItem = (sessionId: string, itemId: string) => {
    const session = sessions.find(s => s.id === sessionId);
    if (!session) throw new Error("Sesión no encontrada");
    session.items = session.items.filter(i => i.id !== itemId);
    recalculateSessionTotals(session);
};

// Products
export const getProducts = () => products.sort((a, b) => a.name.localeCompare(b.name));
export const createProduct = (product: Omit<Product, 'id'>) => {
    const newProduct = { ...product, id: generateId('prod') };
    products.push(newProduct);
};
export const updateProduct = (productData: Product) => {
    const index = products.findIndex(p => p.id === productData.id);
    if (index === -1) throw new Error("Producto no encontrado");
    products[index] = { ...products[index], ...productData };
};
export const deleteProduct = (id: string) => {
    products = products.filter(p => p.id !== id);
};

// Stations
export const getStations = () => stations.sort((a, b) => a.name.localeCompare(b.name));
export const createStation = (station: Omit<Station, 'id'>) => {
    const newStation = { ...station, id: generateId('station') };
    stations.push(newStation);
};
export const updateStation = (stationData: Station) => {
    const index = stations.findIndex(s => s.id === stationData.id);
    if (index === -1) throw new Error("Estación no encontrada");
    stations[index] = { ...stations[index], ...stationData };
};
export const deleteStation = (id: string) => {
    stations = stations.filter(s => s.id !== id);
};

// Promotions
export const getPromotions = () => promotions;
export const togglePromotion = (type: 'two_for_one', active: boolean) => {
    const promo = promotions.find(p => p.type === type);
    if (promo) {
        promo.active = active;
    }
};

// Reports
export const getDailyReports = () => dailyReports.sort((a,b) => b.date.localeCompare(a.date));

const updateDailyReport = (session: Session) => {
    const dateStr = session.ended_at!.toISOString().split('T')[0];
    let report = dailyReports.find(r => r.date === dateStr);

    if (!report) {
        report = { date: dateStr, total_revenue: 0, top_selling_products: [] };
        dailyReports.push(report);
    }

    report.total_revenue += session.total_payable;

    session.items.forEach(item => {
        let productReport = report!.top_selling_products.find(p => p.product_id === item.product_id);
        if (!productReport) {
            productReport = { product_id: item.product_id, product_name: item.product_name, quantity: 0 };
            report!.top_selling_products.push(productReport);
        }
        productReport.quantity += item.qty;
    });

    // Sort products by quantity sold
    report.top_selling_products.sort((a, b) => b.quantity - a.quantity);
};

// Initial calculations for mock sessions
sessions.forEach(session => {
    if (session.status === 'ACTIVE' && session.items.length === 0) {
        if(session.id === 'session-1') {
            addSessionItem(session.id, 'prod-1', 2); // 2 hours of xbox
            addSessionItem(session.id, 'prod-3', 1); // 1 soda
        }
        if(session.id === 'session-2') {
            addSessionItem(session.id, 'prod-2', 1); // 1 hour of pc
            addSessionItem(session.id, 'prod-4', 2); // 2 chips
        }
    } else if (session.status === 'CLOSED' && session.items.length === 0) {
        // Mock items for closed session if needed
        session.items.push(
            {id: 'closed-item-1', product_id: 'prod-2', product_name: '1 hora PC', kind: 'time', qty: 1, unit_price: 7, subtotal: 7, applied_discount: 0, total: 7},
            {id: 'closed-item-2', product_id: 'prod-3', product_name: 'Refresco Lata', kind: 'drink', qty: 1, unit_price: 1.5, subtotal: 1.5, applied_discount: 0, total: 1.5},
            {id: 'closed-item-3', product_id: 'prod-4', product_name: 'Papas Fritas', kind: 'snack', qty: 1, unit_price: 2, subtotal: 2, applied_discount: 0, total: 2},
        )
    }
})
