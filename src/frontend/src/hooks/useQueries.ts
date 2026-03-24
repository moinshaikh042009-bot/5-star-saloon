import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Barber, Booking, Service } from "../backend.d";
import { Variant_cancelled_pending_completed_confirmed } from "../backend.d";
import { useActor } from "./useActor";

export function useGetAllServices() {
  const { actor, isFetching } = useActor();
  return useQuery<Service[]>({
    queryKey: ["services"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllServices();
    },
    enabled: !!actor && !isFetching,
    placeholderData: [],
  });
}

export function useGetAllBarbers() {
  const { actor, isFetching } = useActor();
  return useQuery<Barber[]>({
    queryKey: ["barbers"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllBarbers();
    },
    enabled: !!actor && !isFetching,
    placeholderData: [],
  });
}

export function useGetAllBookings() {
  const { actor, isFetching } = useActor();
  return useQuery<Booking[]>({
    queryKey: ["bookings"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllBookings();
    },
    enabled: !!actor && !isFetching,
    placeholderData: [],
  });
}

export function useCreateBooking() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (booking: Booking) => {
      if (!actor) throw new Error("Not connected");
      return actor.createBooking(booking);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
    },
  });
}

export function useUpdateBookingStatus() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      status,
      booking,
    }: {
      id: bigint;
      status: Variant_cancelled_pending_completed_confirmed;
      booking: Booking;
    }) => {
      if (!actor) throw new Error("Not connected");
      const updatedBooking: Booking = { ...booking, state: status };
      return actor.updateBooking(id, updatedBooking);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
    },
  });
}

export { Variant_cancelled_pending_completed_confirmed };
