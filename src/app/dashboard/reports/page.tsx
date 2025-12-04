"use client"
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts"
import { PageHeader } from "@/components/app/page-header"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { getDailyReports } from "@/lib/definitions"
import { format } from "date-fns"
import { es } from 'date-fns/locale'

export default function ReportsPage() {
    const reports = getDailyReports();

    return (
        <>
            <PageHeader title="Reportes Diarios" description="Revisa los ingresos y ventas de productos de cada día." />
            <div className="space-y-6">
                {reports.length === 0 && (
                    <Card>
                        <CardContent className="pt-6">
                            <p className="text-muted-foreground text-center">Aún no se han generado reportes. Cierra una sesión para crear el primer reporte.</p>
                        </CardContent>
                    </Card>
                )}
                {reports.map(report => (
                    <Card key={report.date}>
                        <CardHeader>
                            <CardTitle>{format(new Date(report.date), "eeee, MMMM dd, yyyy", { locale: es })}</CardTitle>
                            <CardDescription>Ingresos Totales: <span className="font-bold text-foreground">${report.total_revenue.toFixed(2)}</span></CardDescription>
                        </CardHeader>
                        <CardContent>
                             <h3 className="font-semibold mb-4 text-lg">Productos Más Vendidos</h3>
                             {report.top_selling_products.length > 0 ? (
                                <div className="grid md:grid-cols-2 gap-6">
                                    <ul className="space-y-2">
                                        {report.top_selling_products.map(product => (
                                            <li key={product.product_id} className="flex justify-between items-center p-2 rounded-md hover:bg-muted">
                                                <span>{product.product_name}</span>
                                                <span className="font-bold">{product.quantity} vendidos</span>
                                            </li>
                                        ))}
                                    </ul>
                                    <div className="h-[300px] w-full">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <BarChart data={report.top_selling_products.slice(0, 5)}>
                                                <XAxis
                                                    dataKey="product_name"
                                                    stroke="hsl(var(--muted-foreground))"
                                                    fontSize={12}
                                                    tickLine={false}
                                                    axisLine={false}
                                                    tickFormatter={(value) => value.length > 10 ? `${value.substring(0, 10)}...` : value}
                                                />
                                                <YAxis
                                                    stroke="hsl(var(--muted-foreground))"
                                                    fontSize={12}
                                                    tickLine={false}
                                                    axisLine={false}
                                                    tickFormatter={(value) => `${value}`}
                                                />
                                                 <Tooltip 
                                                    cursor={{fill: 'hsl(var(--muted))'}}
                                                    contentStyle={{
                                                        background: 'hsl(var(--background))',
                                                        border: '1px solid hsl(var(--border))',
                                                        borderRadius: 'var(--radius)'
                                                    }}
                                                />
                                                <Bar dataKey="quantity" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>
                             ) : (
                                <p className="text-muted-foreground">No se vendieron productos este día.</p>
                             )}
                        </CardContent>
                    </Card>
                ))}
            </div>
        </>
    )
}
