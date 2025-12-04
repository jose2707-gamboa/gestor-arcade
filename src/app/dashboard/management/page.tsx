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
                        <DialogTitle>{product ? "Edit Product" : "Create Product"}</DialogTitle>
                        <DialogDescription>
                            {product ? "Update the details of this product." : "Add a new product to your inventory."}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        {product && <input type="hidden" name="id" value={product.id} />}
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="name" className="text-right">Name</Label>
                            <Input id="name" name="name" defaultValue={product?.name} className="col-span-3" />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="kind" className="text-right">Kind</Label>
                            <Select name="kind" defaultValue={product?.kind}>
                                <SelectTrigger className="col-span-3">
                                    <SelectValue placeholder="Select a kind" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="time">Time</SelectItem>
                                    <SelectItem value="snack">Snack</SelectItem>
                                    <SelectItem value="drink">Drink</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="price" className="text-right">Price</Label>
                            <Input id="price" name="price" type="number" step="0.01" defaultValue={product?.price} className="col-span-3" />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="active" className="text-right">Active</Label>
                            <Switch id="active" name="active" defaultChecked={product?.active ?? true} />
                        </div>
                    </div>
                    <DialogFooter>
                        <DialogClose asChild><Button type="button" variant="secondary">Cancel</Button></DialogClose>
                        <Button type="submit">Save</Button>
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
                        <DialogTitle>{station ? "Edit Station" : "Create Station"}</DialogTitle>
                        <DialogDescription>
                            {station ? "Update the details of this station." : "Add a new station to your arcade."}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        {station && <input type="hidden" name="id" value={station.id} />}
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="name" className="text-right">Name</Label>
                            <Input id="name" name="name" defaultValue={station?.name} className="col-span-3" />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="type" className="text-right">Type</Label>
                            <Select name="type" defaultValue={station?.type}>
                                <SelectTrigger className="col-span-3">
                                    <SelectValue placeholder="Select a type" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="xbox_s">Xbox Series S</SelectItem>
                                    <SelectItem value="xbox_x">Xbox Series X</SelectItem>
                                    <SelectItem value="pc">PC</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="active" className="text-right">Active</Label>
                            <Switch id="active" name="active" defaultChecked={station?.active ?? true} />
                        </div>
                    </div>
                    <DialogFooter>
                        <DialogClose asChild><Button type="button" variant="secondary">Cancel</Button></DialogClose>
                        <Button type="submit">Save</Button>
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
                        <DialogTitle>Are you sure?</DialogTitle>
                        <DialogDescription>
                            This action cannot be undone. This will permanently delete the {type}.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <DialogClose asChild><Button type="button" variant="secondary">Cancel</Button></DialogClose>
                        <Button type="submit" variant="destructive">Delete</Button>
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
                <CardTitle>2x1 Time Promotion</CardTitle>
                <CardDescription>
                    Enable or disable the "2 for 1" promotion on time products, active on Tuesdays and Thursdays.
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
                            {twoForOne.active ? 'Promotion is Active' : 'Promotion is Inactive'}
                        </Label>
                        <Button type="submit">Save Changes</Button>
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
            <PageHeader title="Management" description="Manage products, stations, and promotions." />
            <Tabs defaultValue="products" className="space-y-4">
                <TabsList>
                    <TabsTrigger value="products"><Package className="mr-2 h-4 w-4"/>Products</TabsTrigger>
                    <TabsTrigger value="stations"><Gamepad2 className="mr-2 h-4 w-4"/>Stations</TabsTrigger>
                    <TabsTrigger value="promotions"><Percent className="mr-2 h-4 w-4"/>Promotions</TabsTrigger>
                </TabsList>

                <TabsContent value="products">
                    <Card>
                        <CardHeader>
                            <CardTitle>Products</CardTitle>
                            <CardDescription>Manage your inventory of time, snacks, and drinks.</CardDescription>
                            <div className="flex justify-end">
                                <ProductForm>
                                    <Button><PlusCircle className="mr-2 h-4 w-4" /> Add Product</Button>
                                </ProductForm>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Name</TableHead>
                                        <TableHead>Kind</TableHead>
                                        <TableHead>Price</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {products.map(product => (
                                        <TableRow key={product.id}>
                                            <TableCell className="font-medium">{product.name}</TableCell>
                                            <TableCell><Badge variant="secondary" className="capitalize">{product.kind}</Badge></TableCell>
                                            <TableCell>${product.price.toFixed(2)}</TableCell>
                                            <TableCell><Badge variant={product.active ? 'default' : 'destructive'}>{product.active ? 'Active' : 'Inactive'}</Badge></TableCell>
                                            <TableCell className="text-right">
                                                <ProductForm product={product}>
                                                    <Button variant="ghost" size="icon"><Edit className="h-4 w-4" /></Button>
                                                </ProductForm>
                                                <DeleteDialog id={product.id} action={deleteProduct} type="product">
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
                            <CardTitle>Stations</CardTitle>
                            <CardDescription>Manage your gaming stations.</CardDescription>
                            <div className="flex justify-end">
                                <StationForm>
                                    <Button><PlusCircle className="mr-2 h-4 w-4" /> Add Station</Button>
                                </StationForm>
                            </div>
                        </CardHeader>
                        <CardContent>
                             <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Name</TableHead>
                                        <TableHead>Type</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {stations.map(station => (
                                        <TableRow key={station.id}>
                                            <TableCell className="font-medium">{station.name}</TableCell>
                                            <TableCell><Badge variant="secondary" className="uppercase">{station.type.replace('_', ' ')}</Badge></TableCell>
                                            <TableCell><Badge variant={station.active ? 'default' : 'destructive'}>{station.active ? 'Active' : 'Inactive'}</Badge></TableCell>
                                            <TableCell className="text-right">
                                                <StationForm station={station}>
                                                    <Button variant="ghost" size="icon"><Edit className="h-4 w-4" /></Button>
                                                </StationForm>
                                                <DeleteDialog id={station.id} action={deleteStation} type="station">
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
