import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { getSessions, getStations, getDailyReports } from "@/lib/definitions"
import { format } from 'date-fns';
import { Gamepad2, DollarSign, Users } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";

export default function DashboardPage() {
  const sessions = getSessions();
  const stations = getStations();
  const reports = getDailyReports();

  const activeSessions = sessions.filter(s => s.status === 'ACTIVE');
  const today = format(new Date(), 'yyyy-MM-dd');
  const todayReport = reports.find(r => r.date === today);

  const stats = [
    { title: "Today's Revenue", value: `$${todayReport?.total_revenue.toFixed(2) ?? '0.00'}`, icon: DollarSign },
    { title: "Active Sessions", value: activeSessions.length, icon: Users },
    { title: "Stations in Use", value: `${activeSessions.length} / ${stations.filter(s => s.active).length}`, icon: Gamepad2 }
  ];

  return (
    <>
      <PageHeader title="Welcome, Admin!" description={`Here's a snapshot of your arcade today, ${format(new Date(), 'MMMM dd, yyyy')}.`} />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat, index) => (
          <Card key={index}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {stat.title}
              </CardTitle>
              <stat.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>
       <div className="mt-8">
            <h2 className="text-xl font-bold font-headline mb-4">Quick Look</h2>
            <Card>
                <CardHeader>
                    <CardTitle>Recent Activity</CardTitle>
                </CardHeader>
                <CardContent>
                    {sessions.slice(0, 5).map(session => (
                        <div key={session.id} className="flex items-center justify-between py-2 border-b last:border-none">
                            <div>
                                <p className="font-medium">{session.customer} at {session.station_name}</p>
                                <p className="text-sm text-muted-foreground">{format(new Date(session.started_at), "h:mm a")}</p>
                            </div>
                            <div className={`text-sm font-semibold px-2 py-1 rounded-full ${session.status === 'ACTIVE' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                                {session.status}
                            </div>
                        </div>
                    ))}
                    {sessions.length === 0 && <p className="text-muted-foreground">No sessions yet today.</p>}
                </CardContent>
            </Card>
        </div>
    </>
  )
}
