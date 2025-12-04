import { notFound } from "next/navigation"
import { format } from "date-fns"
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import { getSessionById, getProducts } from "@/lib/definitions"
import { PageHeader } from "@/components/app/page-header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { addSessionItem, removeSessionItem, closeSession, updateSessionItemQuantity } from "@/lib/actions"
import { Badge } from "@/components/ui/badge"
import { PlusCircle, Trash2, Tag, Percent, Gamepad2, User, Calendar, Clock, DollarSign } from "lucide-react"
import Link from "next/link"
import { KindIcon } from "@/components/app/icons"
import { es } from 'date-fns/locale';

function AddItemForm({ sessionId, isClosed }: { sessionId: string, isClosed: boolean }) {
    const products = getProducts().filter(p => p.active);
    const addSessionItemWithId = addSessionItem.bind(null, sessionId)

    if (isClosed) return null;

    return (
        <form action={addSessionItemWithId} className="grid md:grid-cols-3 gap-4 items-end">
            <div className="grid gap-2">
                <Label htmlFor="product_id">Producto</Label>
                <Select name="product_id" required>
                    <SelectTrigger>
                        <SelectValue placeholder="Selecciona un producto" />
                    </SelectTrigger>
                    <SelectContent>
                        {products.map(product => (
                            <SelectItem key={product.id} value={product.id}>{product.name}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
            <div className="grid gap-2">
                <Label htmlFor="quantity">Cantidad</Label>
                <Input id="quantity" name="quantity" type="number" defaultValue={1} min="1" required />
            </div>
            <Button type="submit" className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Añadir Artículo
            </Button>
        </form>
    )
}

function ItemQuantityControl({ sessionId, itemId, quantity }: { sessionId: string, itemId: string, quantity: number }) {
    return (
        <div className="flex items-center gap-2">
            <form action={updateSessionItemQuantity.bind(null, sessionId, itemId, quantity - 1)}>
                <Button type="submit" size="icon" variant="outline" className="h-6 w-6">-</Button>
            </form>
            <span>{quantity}</span>
            <form action={updateSessionItemQuantity.bind(null, sessionId, itemId, quantity + 1)}>
                <Button type="submit" size="icon" variant="outline" className="h-6 w-6">+</Button>
            </form>
        </div>
    )
}


export default function SessionDetailPage({ params }: { params: { id: string } }) {
    const session = getSessionById(params.id)

    if (!session) {
        notFound()
    }
    
    const closeSessionWithId = closeSession.bind(null, session.id);

    const timeItems = session.items.filter(item => item.kind === 'time')
    const consumptionItems = session.items.filter(item => item.kind !== 'time')

    const sessionDetails = [
        { icon: Gamepad2, label: "Estación", value: session.station_name },
        { icon: User, label: "Cliente", value: session.customer },
        { icon: Calendar, label: "Fecha", value: format(new Date(session.started_at), "MMM dd, yyyy", { locale: es }) },
        { icon: Clock, label: "Hora de Inicio", value: format(new Date(session.started_at), "h:mm a") },
    ]

    return (
        <>
            <PageHeader title="Detalles de la Sesión">
                <Button variant="outline" asChild>
                    <Link href="/dashboard/sessions">Volver a Sesiones</Link>
                </Button>
                {session.status === 'ACTIVE' && (
                    <form action={closeSessionWithId}>
                        <Button type="submit">Cerrar Sesión</Button>
                    </form>
                )}
            </PageHeader>
            <div className="grid gap-6 md:grid-cols-3">
                <div className="md:col-span-2 space-y-6">
                    {session.status === 'ACTIVE' && <Card><CardHeader><CardTitle>Añadir Artículos</CardTitle></CardHeader><CardContent><AddItemForm sessionId={session.id} isClosed={session.status === 'CLOSED'} /></CardContent></Card>}

                    <Card>
                        <CardHeader><CardTitle>Factura de la Sesión</CardTitle></CardHeader>
                        <CardContent>
                             <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Artículo</TableHead>
                                        <TableHead>Cantidad</TableHead>
                                        <TableHead className="text-right">Total</TableHead>
                                        <TableHead className="text-right">Acciones</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {session.items.length === 0 && (
                                        <TableRow>
                                            <TableCell colSpan={4} className="text-center text-muted-foreground">No se han añadido artículos.</TableCell>
                                        </TableRow>
                                    )}
                                    {timeItems.map(item => (
                                        <TableRow key={item.id}>
                                            <TableCell className="font-medium flex items-center gap-2"><KindIcon kind={item.kind} />{item.product_name}</TableCell>
                                            <TableCell><ItemQuantityControl sessionId={session.id} itemId={item.id} quantity={item.qty} /></TableCell>
                                            <TableCell className="text-right font-mono">${item.total.toFixed(2)}</TableCell>
                                            <TableCell className="text-right">
                                                <form action={removeSessionItem.bind(null, session.id, item.id)}>
                                                    <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive"><Trash2 className="h-4 w-4" /></Button>
                                                </form>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                    {consumptionItems.map(item => (
                                        <TableRow key={item.id}>
                                            <TableCell className="font-medium flex items-center gap-2"><KindIcon kind={item.kind} />{item.product_name}</TableCell>
                                            <TableCell><ItemQuantityControl sessionId={session.id} itemId={item.id} quantity={item.qty} /></TableCell>
                                            <TableCell className="text-right font-mono">${item.total.toFixed(2)}</TableCell>
                                            <TableCell className="text-right">
                                                <form action={removeSessionItem.bind(null, session.id, item.id)}>
                                                    <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive"><Trash2 className="h-4 w-4" /></Button>
                                                </form>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </div>

                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Info de la Sesión</CardTitle>
                            <Badge className="w-fit" variant={session.status === 'ACTIVE' ? 'default' : 'secondary'}>{session.status}</Badge>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            {sessionDetails.map(detail => (
                                <div key={detail.label} className="flex items-center text-sm">
                                    <detail.icon className="h-4 w-4 mr-2 text-muted-foreground" />
                                    <span className="font-medium mr-2">{detail.label}:</span>
                                    <span>{detail.value}</span>
                                </div>
                            ))}
                             {session.ended_at && (
                                <div className="flex items-center text-sm">
                                    <Clock className="h-4 w-4 mr-2 text-muted-foreground" />
                                    <span className="font-medium mr-2">Hora de Fin:</span>
                                    <span>{format(new Date(session.ended_at), "h:mm a")}</span>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                            <CardTitle>Resumen</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2 text-sm">
                             <div className="flex justify-between">
                                <span className="text-muted-foreground flex items-center gap-2"><Tag className="h-4 w-4"/>Subtotal Tiempo</span>
                                <span>${session.total_time_amount.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground flex items-center gap-2"><Tag className="h-4 w-4"/>Subtotal Consumibles</span>
                                <span>${session.total_consumption_amount.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between text-destructive">
                                <span className="flex items-center gap-2"><Percent className="h-4 w-4"/>Descuentos</span>
                                <span>-${session.discount_amount.toFixed(2)}</span>
                            </div>
                        </CardContent>
                        <Separator />
                        <CardFooter className="pt-4">
                            <div className="w-full flex justify-between font-bold text-lg">
                                <span className="flex items-center gap-2"><DollarSign className="h-5 w-5"/>Total a Pagar</span>
                                <span className="font-mono">${session.total_payable.toFixed(2)}</span>
                            </div>
                        </CardFooter>
                    </Card>
                </div>
            </div>
        </>
    )
}
