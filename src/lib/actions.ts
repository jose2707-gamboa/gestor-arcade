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
    station_id: z.string().min(1, "Por favor selecciona una estación."),
    customer: z.string().optional(),
});

export async function createSession(formData: FormData) {
    const validatedFields = sessionSchema.safeParse({
        station_id: formData.get("station_id"),
        customer: formData.get("customer"),
    });

    if (!validatedFields.success) {
        console.error(validatedFields.error.flatten().fieldErrors);
        return {
            errors: validatedFields.error.flatten().fieldErrors,
        };
    }

    try {
        apiCreateSession(validatedFields.data);
    } catch (error) {
        console.error(error)
        return { message: "Error al crear la sesión." };
    }

    revalidatePath("/dashboard/sessions");
    revalidatePath("/dashboard");
}

export async function closeSession(sessionId: string) {
    try {
        apiCloseSession(sessionId);
    } catch (error) {
        return { message: "Error al cerrar la sesión." };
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
        return { message: "Error al eliminar la sesión." };
    }
    revalidatePath("/dashboard/sessions");
    revalidatePath("/dashboard");
    redirect("/dashboard/sessions");
}

const sessionItemSchema = z.object({
    product_id: z.string().min(1, "Por favor selecciona un producto."),
    quantity: z.coerce.number().min(1, "La cantidad debe ser al menos 1."),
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
        return { message: "Error al añadir el artículo." };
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
            return { message: "Error al eliminar el artículo." };
        }
    } else {
        try {
            apiUpdateSessionItem(sessionId, itemId, newQuantity);
        } catch(error) {
            return { message: "Error al actualizar la cantidad del artículo." };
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
        return { message: "Error al eliminar el artículo." };
    }
    revalidatePath(`/dashboard/sessions/${sessionId}`);
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/reports");
}

const productSchema = z.object({
    id: z.string().optional(),
    name: z.string().min(1, "El nombre es requerido."),
    kind: z.enum(["time", "snack", "drink"]),
    price: z.coerce.number().positive("El precio debe ser positivo."),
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
        return { message: "Error al guardar el producto." };
    }
    
    revalidatePath("/dashboard/management");
}

export async function deleteProduct(productId: string) {
    try {
        apiDeleteProduct(productId);
    } catch (error) {
        return { message: "Error al eliminar el producto." };
    }
    revalidatePath("/dashboard/management");
}


const stationSchema = z.object({
    id: z.string().optional(),
    name: z.string().min(1, "El nombre es requerido."),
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
        return { message: "Error al guardar la estación." };
    }

    revalidatePath("/dashboard/management");
}

export async function deleteStation(stationId: string) {
    try {
        apiDeleteStation(stationId);
    } catch (error) {
        return { message: "Error al eliminar la estación." };
    }
    revalidatePath("/dashboard/management");
}

export async function toggleTwoForOnePromotion(formData: FormData) {
    const active = formData.get('active') === 'on';
    try {
        apiTogglePromotion("two_for_one", active);
    } catch (error) {
        return { message: "Error al actualizar la promoción." };
    }
    revalidatePath("/dashboard/management");
}
