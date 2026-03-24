import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Service {
    id: bigint;
    duration: bigint;
    name: string;
    description: string;
    price: bigint;
}
export interface Booking {
    customerName: string;
    email: string;
    state: Variant_cancelled_pending_completed_confirmed;
    preferredDate: string;
    notes: string;
    preferredTime: string;
    serviceId: bigint;
    phone: string;
    barberId: bigint;
}
export interface Barber {
    id: bigint;
    bio: string;
    name: string;
    specialties: Array<string>;
}
export interface UserProfile {
    name: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export enum Variant_cancelled_pending_completed_confirmed {
    cancelled = "cancelled",
    pending = "pending",
    completed = "completed",
    confirmed = "confirmed"
}
export interface backendInterface {
    addBarber(barber: Barber): Promise<void>;
    addService(service: Service): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createBooking(booking: Booking): Promise<bigint>;
    deleteBarber(barberId: bigint): Promise<void>;
    deleteBooking(id: bigint): Promise<void>;
    deleteService(serviceId: bigint): Promise<void>;
    getAllBarbers(): Promise<Array<Barber>>;
    getAllBookings(): Promise<Array<Booking>>;
    getAllServices(): Promise<Array<Service>>;
    getBarber(barberId: bigint): Promise<Barber>;
    getBarberByName(barberName: string): Promise<Array<Barber>>;
    getBarbersBySpecialty(specialty: string): Promise<Array<Barber>>;
    getBooking(id: bigint): Promise<Booking>;
    getBookingByCustomerName(customerName: string): Promise<Array<Booking>>;
    getBookingsByDate(date: string): Promise<Array<Booking>>;
    getBookingsByState(state: Variant_cancelled_pending_completed_confirmed): Promise<Array<Booking>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getService(serviceId: bigint): Promise<Service>;
    getSortedByPrice(): Promise<Array<Service>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    searchServicesByName(name: string): Promise<Array<Service>>;
    sortByDurationAscending(): Promise<Array<Service>>;
    sortByDurationDescending(): Promise<Array<Service>>;
    updateBarber(barber: Barber): Promise<void>;
    updateBooking(id: bigint, updatedBooking: Booking): Promise<void>;
    updateService(service: Service): Promise<void>;
}
