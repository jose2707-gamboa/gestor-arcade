import { format, formatDistanceToNow, isToday } from "date-fns"
import { PlusCircle, MoreVertical, Edit, Trash2, XCircle, Gamepad2, User } from "lucide-react"
import Link from "next/link"

import { PageHeader } from "@/components/app/page-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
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
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { getSessions, getStations, type Session } from "@/lib/definitions"
import { createSession, closeSession, deleteSession } from "@/lib/actions"
import { Badge } from "@/components/ui/badge"

function SessionCard({ session }: { session: Session }) {
    const closeSessionWithId = closeSession.bind(null, session.id);
    const deleteSessionWithId = deleteSession.bind(null, session.id);

    return (
        <Card>
            <CardHeader>
                <div className="flex justify-between items-start">
                    <div>
                        <CardTitle className="font-headline text-xl">{session.station_name}</CardTitle>
                        <CardDescription>
                            Started {formatDistanceToNow(new Date(session.started_at), { addSuffix: true })}
                        </CardDescription>
                    </div>
                     <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                                <MoreVertical className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuItem asChild>
                                <Link href={`/dashboard/sessions/${session.id}`}><Edit className="mr-2 h-4 w-4"/> Edit / View</Link>
                            </DropdownMenuItem>
                            {session.status === 'ACTIVE' && (
                                <form action={closeSessionWithId} className="w-full">
                                    <button type="submit" className="relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 w-full">
                                        <XCircle className="mr-2 h-4 w-4"/> Close Session
                                    </button>
                                </form>
                            )}
                            <form action={deleteSessionWithId} className="w-full">
                                <button type="submit" className="relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors focus:bg-destructive focus:text-destructive-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 w-full">
                                    <Trash2 className="mr-2 h-4 w-4" /> Delete
                                </button>
                            </form>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </CardHeader>
            <CardContent>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <User className="h-4 w-4" />
                    <span>{session.customer}</span>
                </div>
            </CardContent>
            <CardFooter>
                 <div className="text-lg font-bold">
                    ${session.total_payable.toFixed(2)}
                 </div>
            </CardFooter>
        </Card>
    )
}

function NewSessionDialog() {
    const stations = getStations().filter(s => s.active);
    const activeSessionStationIds = getSessions().filter(s => s.status === 'ACTIVE').map(s => s.station_id);
    const availableStations = stations.filter(s => !activeSessionStationIds.includes(s.id));

    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button>
                    <PlusCircle className="mr-2 h-4 w-4" /> New Session
                </Button>
            </DialogTrigger>
            <DialogContent>
                <form action={createSession}>
                    <DialogHeader>
                        <DialogTitle>Start a New Session</DialogTitle>
                        <DialogDescription>
                            Select an available station and enter customer details to begin.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="station_id" className="text-right">Station</Label>
                            <Select name="station_id">
                                <SelectTrigger className="col-span-3">
                                    <SelectValue placeholder="Select an available station" />
                                </SelectTrigger>
                                <SelectContent>
                                    {availableStations.map(station => (
                                        <SelectItem key={station.id} value={station.id}>
                                            {station.name}
                                        </SelectItem>
                                    ))}
                                    {availableStations.length === 0 && <p className="p-4 text-sm text-muted-foreground">No available stations.</p>}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="customer" className="text-right">Customer Name</Label>
                            <Input id="customer" name="customer" placeholder="Optional" className="col-span-3" />
                        </div>
                    </div>
                    <DialogFooter>
                        <DialogClose asChild><Button type="button" variant="secondary">Cancel</Button></DialogClose>
                        <Button type="submit">Start Session</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}

export default function SessionsPage() {
    const sessions = getSessions();
    const activeSessions = sessions.filter(s => s.status === 'ACTIVE');
    const todayClosedSessions = sessions.filter(s => s.status === 'CLOSED' && isToday(new Date(s.ended_at!)));

    return (
        <>
            <PageHeader title="Sessions" description="Manage active and recent gaming sessions.">
                <NewSessionDialog />
            </PageHeader>
            
            <div className="space-y-8">
                <div>
                    <h2 className="text-2xl font-bold font-headline mb-4">Active Sessions ({activeSessions.length})</h2>
                    {activeSessions.length > 0 ? (
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                            {activeSessions.map(session => (
                                <SessionCard key={session.id} session={session} />
                            ))}
                        </div>
                    ) : (
                         <Card className="flex flex-col items-center justify-center p-8 border-dashed">
                             <Gamepad2 className="w-16 h-16 text-muted-foreground mb-4" />
                            <h3 className="text-xl font-semibold">No Active Sessions</h3>
                            <p className="text-muted-foreground">Start a new session to get going!</p>
                        </Card>
                    )}
                </div>

                <div>
                    <h2 className="text-2xl font-bold font-headline mb-4">Today's Closed Sessions ({todayClosedSessions.length})</h2>
                     {todayClosedSessions.length > 0 ? (
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                            {todayClosedSessions.map(session => (
                                <SessionCard key={session.id} session={session} />
                            ))}
                        </div>
                    ) : (
                        <p className="text-muted-foreground">No sessions have been closed today.</p>
                    )}
                </div>
            </div>
        </>
    )
}
