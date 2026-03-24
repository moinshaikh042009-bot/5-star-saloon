import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Toaster } from "@/components/ui/sonner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ArrowLeft, LogOut, Shield, Star } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  Variant_cancelled_pending_completed_confirmed,
  useGetAllBookings,
  useUpdateBookingStatus,
} from "../hooks/useQueries";

const STATUS = Variant_cancelled_pending_completed_confirmed;

const STATUS_COLORS: Record<string, string> = {
  pending: "border-yellow-400/60 text-yellow-700 bg-yellow-50",
  confirmed: "border-green-400/60 text-green-700 bg-green-50",
  completed: "border-blue-400/60 text-blue-700 bg-blue-50",
  cancelled: "border-red-400/60 text-red-700 bg-red-50",
};

function LoginScreen({ onLogin }: { onLogin: () => void }) {
  const { login, isLoggingIn } = useInternetIdentity();

  function handleLogin() {
    login();
    onLogin();
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-card border border-border rounded-2xl p-12 text-center max-w-md w-full mx-4 shadow-md"
      >
        <div className="flex justify-center mb-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <Star key={i} className="w-5 h-5 fill-gold text-gold" />
          ))}
        </div>
        <div className="w-16 h-16 rounded-full bg-gold/10 flex items-center justify-center mx-auto mb-6">
          <Shield className="w-8 h-8 text-gold" />
        </div>
        <h1 className="font-display font-bold text-3xl text-foreground uppercase tracking-wide mb-2">
          ADMIN PORTAL
        </h1>
        <p className="font-sans text-muted-foreground text-sm mb-8">
          5 Star Saloon — Staff Access
        </p>
        <Button
          data-ocid="admin.login.primary_button"
          onClick={handleLogin}
          disabled={isLoggingIn}
          className="w-full bg-gold text-white hover:bg-gold-light rounded-full py-6 font-sans font-bold tracking-widest text-sm"
        >
          {isLoggingIn ? "SIGNING IN..." : "SIGN IN"}
        </Button>
      </motion.div>
    </div>
  );
}

export default function AdminPage({ onBack }: { onBack: () => void }) {
  const { identity, clear } = useInternetIdentity();
  const [loggingIn, setLoggingIn] = useState(false);
  const { data: bookings, isLoading } = useGetAllBookings();
  const updateStatus = useUpdateBookingStatus();

  const isAuthenticated = !!identity;

  if (!isAuthenticated && !loggingIn) {
    return <LoginScreen onLogin={() => setLoggingIn(true)} />;
  }

  async function handleStatusChange(
    index: number,
    newStatus: Variant_cancelled_pending_completed_confirmed,
  ) {
    if (!bookings || !bookings[index]) return;
    try {
      await updateStatus.mutateAsync({
        id: BigInt(index),
        status: newStatus,
        booking: bookings[index],
      });
      toast.success("Booking status updated.");
    } catch {
      toast.error("Failed to update status.");
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Toaster position="top-right" />

      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <Button
                data-ocid="admin.back.button"
                variant="ghost"
                size="sm"
                onClick={onBack}
                className="text-muted-foreground hover:text-gold"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Site
              </Button>
              <div className="h-6 w-px bg-border" />
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-gold" />
                <span className="font-display font-bold text-sm text-foreground uppercase tracking-wider">
                  Admin Panel
                </span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {identity && (
                <span className="font-sans text-xs text-muted-foreground hidden sm:block">
                  {identity.getPrincipal().toString().slice(0, 12)}...
                </span>
              )}
              <Button
                data-ocid="admin.logout.button"
                variant="outline"
                size="sm"
                onClick={clear}
                className="border-border text-muted-foreground hover:text-gold hover:border-gold"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-8">
          <h2 className="font-display font-bold text-3xl text-foreground uppercase tracking-wide mb-2">
            BOOKINGS
          </h2>
          <p className="font-sans text-muted-foreground text-sm">
            Manage all customer appointments.
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {Object.values(STATUS).map((status) => {
            const count =
              bookings?.filter((b) => b.state === status).length ?? 0;
            return (
              <div
                key={status}
                className={`bg-card border rounded-xl p-4 ${
                  STATUS_COLORS[status]?.split(" ")[0] ?? "border-border"
                }`}
              >
                <p className="font-sans text-xs uppercase tracking-wider text-muted-foreground mb-1">
                  {status}
                </p>
                <p className="font-display font-bold text-3xl text-foreground">
                  {count}
                </p>
              </div>
            );
          })}
        </div>

        {/* Table */}
        <div
          data-ocid="admin.bookings.table"
          className="bg-card border border-border rounded-xl overflow-hidden shadow-sm"
        >
          {isLoading ? (
            <div
              data-ocid="admin.bookings.loading_state"
              className="p-8 space-y-4"
            >
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-12 w-full rounded-lg" />
              ))}
            </div>
          ) : !bookings || bookings.length === 0 ? (
            <div
              data-ocid="admin.bookings.empty_state"
              className="p-16 text-center"
            >
              <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center mx-auto mb-4">
                <Shield className="w-6 h-6 text-muted-foreground" />
              </div>
              <p className="font-display text-lg text-foreground uppercase mb-2">
                No Bookings Yet
              </p>
              <p className="font-sans text-sm text-muted-foreground">
                New bookings will appear here.
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="border-border hover:bg-transparent bg-secondary">
                  {[
                    "Customer",
                    "Phone",
                    "Email",
                    "Service",
                    "Barber",
                    "Date",
                    "Time",
                    "Status",
                    "Actions",
                  ].map((h) => (
                    <TableHead
                      key={h}
                      className="font-sans text-xs uppercase tracking-wider text-muted-foreground"
                    >
                      {h}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {bookings.map((booking, index) => (
                  <TableRow
                    key={`${booking.customerName}-${booking.preferredDate}-${booking.preferredTime}-${index}`}
                    data-ocid={`admin.bookings.row.${index + 1}`}
                    className="border-border hover:bg-secondary/50"
                  >
                    <TableCell className="font-sans font-medium text-foreground">
                      {booking.customerName}
                    </TableCell>
                    <TableCell className="font-sans text-sm text-muted-foreground">
                      {booking.phone}
                    </TableCell>
                    <TableCell className="font-sans text-sm text-muted-foreground">
                      {booking.email || "—"}
                    </TableCell>
                    <TableCell className="font-sans text-sm text-muted-foreground">
                      {booking.serviceId.toString()}
                    </TableCell>
                    <TableCell className="font-sans text-sm text-muted-foreground">
                      {booking.barberId.toString()}
                    </TableCell>
                    <TableCell className="font-sans text-sm text-muted-foreground">
                      {booking.preferredDate}
                    </TableCell>
                    <TableCell className="font-sans text-sm text-muted-foreground">
                      {booking.preferredTime}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={`font-sans text-xs capitalize ${
                          STATUS_COLORS[booking.state] ?? "border-border"
                        }`}
                      >
                        {booking.state}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Select
                        value={booking.state}
                        onValueChange={(v) =>
                          handleStatusChange(
                            index,
                            v as Variant_cancelled_pending_completed_confirmed,
                          )
                        }
                      >
                        <SelectTrigger
                          data-ocid={`admin.bookings.status.select.${index + 1}`}
                          className="h-8 w-32 bg-secondary border-border font-sans text-xs"
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.values(STATUS).map((s) => (
                            <SelectItem
                              key={s}
                              value={s}
                              className="font-sans text-xs capitalize"
                            >
                              {s}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
      </main>
    </div>
  );
}
