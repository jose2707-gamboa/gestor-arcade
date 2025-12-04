"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import {
    createSession as apiCreateSession,
    closeSession as apiCloseSession,
    deleteSession as apiDeleteSession,
    addSessionItem as apiAddSessionItem,
    updateSessionItem as apiUpdateSessionItem,
    removeSessionItem as apiRemoveSessionItem,
    createProduct as apiCreateProduct,
    updateProduct as apiUpdateProduct,
    deleteProduct as apiDeleteProduct,
    createStation as apiCreateStation,
    updateStation as apiUpdateStation,
    deleteStation as apiDeleteStation,
    togglePromotion as apiTogglePromotion,
    type Product,
    type Station
} from "./definitions";

const sessionSchema = z.object({
    station_id: z.string().min(1, "Please select a station."),
    customer: z.string().optional(),
});

export async function createSession(formData: FormData) {
    const validatedFields = sessionSchema.safeParse({
        station_id: formData.get("station_id"),
        customer: formData.get("customer"),
    });

    if (!validatedFields.success) {
        // This is a simplified error handling. In a real app, you'd return this to the form.
        console.error(validatedFields.error.flatten().fieldErrors);
        return {
            errors: validatedFields.error.flatten().fieldErrors,
        };
    }

    try {
        apiCreateSession(validatedFields.data);
    } catch (error) {
        console.error(error)
        return { message: "Failed to create session." };
    }

    revalidatePath("/dashboard/sessions");
    revalidatePath("/dashboard");
}

export async function closeSession(sessionId: string) {
    try {
        apiCloseSession(sessionId);
    } catch (error) {
        return { message: "Failed to close session." };
    }
    revalidatePath(`/dashboard/sessions/${sessionId}`);
    revalidatePath("/dashboard/sessions");
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/reports");
}

export async function deleteSession(sessionId: string) {
    try {
        apiDeleteSession(sessionId);
    } catch (error) {
        return { message: "Failed to delete session." };
    }
    revalidatePath("/dashboard/sessions");
    revalidatePath("/dashboard");
    redirect("/dashboard/sessions");
}

const sessionItemSchema = z.object({
    product_id: z.string().min(1, "Please select a product."),
    quantity: z.coerce.number().min(1, "Quantity must be at least 1."),
});

export async function addSessionItem(sessionId: string, formData: FormData) {
    const validatedFields = sessionItemSchema.safeParse({
        product_id: formData.get("product_id"),
        quantity: formData.get("quantity"),
    });

    if (!validatedFields.success) {
        console.error(validatedFields.error.flatten().fieldErrors);
        return {
            errors: validatedFields.error.flatten().fieldErrors,
        };
    }
    
    try {
        apiAddSessionItem(sessionId, validatedFields.data.product_id, validatedFields.data.quantity);
    } catch (error) {
        return { message: "Failed to add item." };
    }
    
    revalidatePath(`/dashboard/sessions/${sessionId}`);
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/reports");
}

export async function updateSessionItemQuantity(sessionId: string, itemId: string, newQuantity: number) {
    if (newQuantity < 1) {
        try {
            apiRemoveSessionItem(sessionId, itemId);
        } catch(error) {
            return { message: "Failed to remove item." };
        }
    } else {
        try {
            apiUpdateSessionItem(sessionId, itemId, newQuantity);
        } catch(error) {
            return { message: "Failed to update item quantity." };
        }
    }
    revalidatePath(`/dashboard/sessions/${sessionId}`);
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/reports");
}

export async function removeSessionItem(sessionId: string, itemId: string) {
    try {
        apiRemoveSessionItem(sessionId, itemId);
    } catch (error) {
        return { message: "Failed to remove item." };
    }
    revalidatePath(`/dashboard/sessions/${sessionId}`);
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/reports");
}

const productSchema = z.object({
    id: z.string().optional(),
    name: z.string().min(1, "Name is required."),
    kind: z.enum(["time", "snack", "drink"]),
    price: z.coerce.number().positive("Price must be positive."),
    active: z.coerce.boolean(),
});

export async function createOrUpdateProduct(formData: FormData) {
    const validatedFields = productSchema.safeParse({
        id: formData.get("id") || undefined,
        name: formData.get("name"),
        kind: formData.get("kind"),
        price: formData.get("price"),
        active: formData.get("active") === "on",
    });

    if (!validatedFields.success) {
        console.error(validatedFields.error.flatten().fieldErrors);
        return {
            errors: validatedFields.error.flatten().fieldErrors,
        };
    }

    try {
        if (validatedFields.data.id) {
            apiUpdateProduct(validatedFields.data as Product);
        } else {
            apiCreateProduct(validatedFields.data as Omit<Product, 'id'>);
        }
    } catch (error) {
        return { message: "Failed to save product." };
    }
    
    revalidatePath("/dashboard/management");
}

export async function deleteProduct(productId: string) {
    try {
        apiDeleteProduct(productId);
    } catch (error) {
        return { message: "Failed to delete product." };
    }
    revalidatePath("/dashboard/management");
}


const stationSchema = z.object({
    id: z.string().optional(),
    name: z.string().min(1, "Name is required."),
    type: z.enum(["xbox_s", "xbox_x", "pc"]),
    active: z.coerce.boolean(),
});


export async function createOrUpdateStation(formData: FormData) {
    const validatedFields = stationSchema.safeParse({
        id: formData.get("id") || undefined,
        name: formData.get("name"),
        type: formData.get("type"),
        active: formData.get("active") === "on",
    });

    if (!validatedFields.success) {
        console.error(validatedFields.error.flatten().fieldErrors);
        return {
            errors: validatedFields.error.flatten().fieldErrors,
        };
    }
    
    try {
        if (validatedFields.data.id) {
            apiUpdateStation(validatedFields.data as Station);
        } else {
            apiCreateStation(validatedFields.data as Omit<Station, 'id'>);
        }
    } catch(error) {
        return { message: "Failed to save station." };
    }

    revalidatePath("/dashboard/management");
}

export async function deleteStation(stationId: string) {
    try {
        apiDeleteStation(stationId);
    } catch (error) {
        return { message: "Failed to delete station." };
    }
    revalidatePath("/dashboard/management");
}

export async function toggleTwoForOnePromotion(active: boolean) {
    try {
        apiTogglePromotion("two_for_one", active);
    } catch (error) {
        return { message: "Failed to update promotion." };
    }
    revalidatePath("/dashboard/management");
}
