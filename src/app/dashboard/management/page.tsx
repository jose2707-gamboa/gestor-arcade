import {
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
} from "@/components/ui/tabs"
import { PageHeader } from "@/components/app/page-header"
import { getProducts, getStations, getPromotions, type Product, type Station } from "@/lib/definitions"
import { createOrUpdateProduct, deleteProduct, createOrUpdateStation, deleteStation, toggleTwoForOnePromotion } from "@/lib/actions"
import { Button } from "@/components/ui/button"
import { PlusCircle, Edit, Trash, Gamepad2, Package, Percent } from "lucide-react"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DialogClose,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"

function ProductForm({ product, children }: { product?: Product, children: React.ReactNode }) {
    return (
        <Dialog>
            <DialogTrigger asChild>{children}</DialogTrigger>
            <DialogContent>
                <form action={createOrUpdateProduct}>
                    <DialogHeader>
                        <DialogTitle>{product ? "Editar Producto" : "Crear Producto"}</DialogTitle>
                        <DialogDescription>
                            {product ? "Actualiza los detalles de este producto." : "Añade un nuevo producto a tu inventario."}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        {product && <input type="hidden" name="id" value={product.id} />}
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="name" className="text-right">Nombre</Label>
                            <Input id="name" name="name" defaultValue={product?.name} className="col-span-3" />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="kind" className="text-right">Tipo</Label>
                            <Select name="kind" defaultValue={product?.kind}>
                                <SelectTrigger className="col-span-3">
                                    <SelectValue placeholder="Selecciona un tipo" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="time">Tiempo</SelectItem>
                                    <SelectItem value="snack">Snack</SelectItem>
                                    <SelectItem value="drink">Bebida</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="price" className="text-right">Precio</Label>
                            <Input id="price" name="price" type="number" step="0.01" defaultValue={product?.price} className="col-span-3" />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="active" className="text-right">Activo</Label>
                            <Switch id="active" name="active" defaultChecked={product?.active ?? true} />
                        </div>
                    </div>
                    <DialogFooter>
                        <DialogClose asChild><Button type="button" variant="secondary">Cancelar</Button></DialogClose>
                        <Button type="submit">Guardar</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}

function StationForm({ station, children }: { station?: Station, children: React.ReactNode }) {
    return (
        <Dialog>
            <DialogTrigger asChild>{children}</DialogTrigger>
            <DialogContent>
                <form action={createOrUpdateStation}>
                    <DialogHeader>
                        <DialogTitle>{station ? "Editar Estación" : "Crear Estación"}</DialogTitle>
                        <DialogDescription>
                            {station ? "Actualiza los detalles de esta estación." : "Añade una nueva estación a tu arcade."}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        {station && <input type="hidden" name="id" value={station.id} />}
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="name" className="text-right">Nombre</Label>
                            <Input id="name" name="name" defaultValue={station?.name} className="col-span-3" />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="type" className="text-right">Tipo</Label>
                            <Select name="type" defaultValue={station?.type}>
                                <SelectTrigger className="col-span-3">
                                    <SelectValue placeholder="Selecciona un tipo" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="xbox_s">Xbox Series S</SelectItem>
                                    <SelectItem value="xbox_x">Xbox Series X</SelectItem>
                                    <SelectItem value="pc">PC</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="active" className="text-right">Activa</Label>
                            <Switch id="active" name="active" defaultChecked={station?.active ?? true} />
                        </div>
                    </div>
                    <DialogFooter>
                        <DialogClose asChild><Button type="button" variant="secondary">Cancelar</Button></DialogClose>
                        <Button type="submit">Guardar</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}

function DeleteDialog({ id, action, type, children }: { id: string, action: (id: string) => void, type: string, children: React.ReactNode }) {
    return (
        <Dialog>
            <DialogTrigger asChild>{children}</DialogTrigger>
            <DialogContent>
                <form action={() => action(id)}>
                    <DialogHeader>
                        <DialogTitle>¿Estás seguro?</DialogTitle>
                        <DialogDescription>
                            Esta acción no se puede deshacer. Esto eliminará permanentemente el {type}.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <DialogClose asChild><Button type="button" variant="secondary">Cancelar</Button></DialogClose>
                        <Button type="submit" variant="destructive">Eliminar</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}

function PromotionsTab() {
    const promotions = getPromotions();
    const twoForOne = promotions.find(p => p.type === 'two_for_one');
    
    if (!twoForOne) return null;
    
    return (
        <Card>
            <CardHeader>
                <CardTitle>Promoción 2x1 en Tiempo</CardTitle>
                <CardDescription>
                    Activa o desactiva la promoción "2 por 1" en productos de tiempo, activa los martes y jueves.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <form action={async (formData) => {
                    "use server";
                    await toggleTwoForOnePromotion(formData.get('active') === 'on');
                }}>
                    <div className="flex items-center space-x-4">
                        <Switch name="active" id="promo-active" defaultChecked={twoForOne.active} />
                        <Label htmlFor="promo-active" className="flex-grow">
                            {twoForOne.active ? 'Promoción Activa' : 'Promoción Inactiva'}
                        </Label>
                        <Button type="submit">Guardar Cambios</Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    );
}

export default function ManagementPage() {
    const products = getProducts();
    const stations = getStations();

    return (
        <>
            <PageHeader title="Gestión" description="Gestiona productos, estaciones y promociones." />
            <Tabs defaultValue="products" className="space-y-4">
                <TabsList>
                    <TabsTrigger value="products"><Package className="mr-2 h-4 w-4"/>Productos</TabsTrigger>
                    <TabsTrigger value="stations"><Gamepad2 className="mr-2 h-4 w-4"/>Estaciones</TabsTrigger>
                    <TabsTrigger value="promotions"><Percent className="mr-2 h-4 w-4"/>Promociones</TabsTrigger>
                </TabsList>

                <TabsContent value="products">
                    <Card>
                        <CardHeader>
                            <CardTitle>Productos</CardTitle>
                            <CardDescription>Gestiona tu inventario de tiempo, snacks y bebidas.</CardDescription>
                            <div className="flex justify-end">
                                <ProductForm>
                                    <Button><PlusCircle className="mr-2 h-4 w-4" /> Añadir Producto</Button>
                                </ProductForm>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Nombre</TableHead>
                                        <TableHead>Tipo</TableHead>
                                        <TableHead>Precio</TableHead>
                                        <TableHead>Estado</TableHead>
                                        <TableHead className="text-right">Acciones</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {products.map(product => (
                                        <TableRow key={product.id}>
                                            <TableCell className="font-medium">{product.name}</TableCell>
                                            <TableCell><Badge variant="secondary" className="capitalize">{product.kind === 'time' ? 'Tiempo' : product.kind === 'snack' ? 'Snack' : 'Bebida'}</Badge></TableCell>
                                            <TableCell>${product.price.toFixed(2)}</TableCell>
                                            <TableCell><Badge variant={product.active ? 'default' : 'destructive'}>{product.active ? 'Activo' : 'Inactivo'}</Badge></TableCell>
                                            <TableCell className="text-right">
                                                <ProductForm product={product}>
                                                    <Button variant="ghost" size="icon"><Edit className="h-4 w-4" /></Button>
                                                </ProductForm>
                                                <DeleteDialog id={product.id} action={deleteProduct} type="producto">
                                                     <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive"><Trash className="h-4 w-4" /></Button>
                                                </DeleteDialog>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="stations">
                    <Card>
                         <CardHeader>
                            <CardTitle>Estaciones</CardTitle>
                            <CardDescription>Gestiona tus estaciones de juego.</CardDescription>
                            <div className="flex justify-end">
                                <StationForm>
                                    <Button><PlusCircle className="mr-2 h-4 w-4" /> Añadir Estación</Button>
                                </StationForm>
                            </div>
                        </CardHeader>
                        <CardContent>
                             <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Nombre</TableHead>
                                        <TableHead>Tipo</TableHead>
                                        <TableHead>Estado</TableHead>
                                        <TableHead className="text-right">Acciones</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {stations.map(station => (
                                        <TableRow key={station.id}>
                                            <TableCell className="font-medium">{station.name}</TableCell>
                                            <TableCell><Badge variant="secondary" className="uppercase">{station.type.replace('_', ' ')}</Badge></TableCell>
                                            <TableCell><Badge variant={station.active ? 'default' : 'destructive'}>{station.active ? 'Activa' : 'Inactiva'}</Badge></TableCell>
                                            <TableCell className="text-right">
                                                <StationForm station={station}>
                                                    <Button variant="ghost" size="icon"><Edit className="h-4 w-4" /></Button>
                                                </StationForm>
                                                <DeleteDialog id={station.id} action={deleteStation} type="estación">
                                                     <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive"><Trash className="h-4 w-4" /></Button>
                                                </DeleteDialog>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="promotions">
                   <PromotionsTab />
                </TabsContent>
            </Tabs>
        </>
    )
}
