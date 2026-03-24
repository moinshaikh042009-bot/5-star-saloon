import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";
import Iter "mo:core/Iter";
import Array "mo:core/Array";
import Text "mo:core/Text";
import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  public type UserProfile = {
    name : Text;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  type Booking = {
    customerName : Text;
    phone : Text;
    email : Text;
    serviceId : Nat;
    barberId : Nat;
    preferredDate : Text;
    preferredTime : Text;
    notes : Text;
    state : {
      #pending;
      #confirmed;
      #completed;
      #cancelled;
    };
  };

  module Service {
    public type Service = {
      id : Nat;
      name : Text;
      description : Text;
      price : Nat;
      duration : Nat;
    };

    public func compareByPrice(service1 : Service, service2 : Service) : Order.Order {
      Nat.compare(service1.price, service2.price);
    };
  };

  type Barber = {
    id : Nat;
    name : Text;
    bio : Text;
    specialties : [Text];
  };

  var nextBookingId = 1;

  let services = Map.fromArray<Nat, Service.Service>([(1, {
    id = 1;
    name = "Haircut";
    description = "Classic men's haircut";
    price = 2500;
    duration = 30;
  }), (2, {
    id = 2;
    name = "Beard Trim";
    description = "Beard grooming and shaping";
    price = 1500;
    duration = 20;
  }), (3, {
    id = 3;
    name = "Signature Shave";
    description = "Luxury hot towel shave";
    price = 3000;
    duration = 40;
  }), (4, {
    id = 4;
    name = "Facial Treatment";
    description = "Relaxing facial skin care";
    price = 4000;
    duration = 45;
  })]);

  let barbers = Map.fromArray<Nat, Barber>([(1, {
    id = 1;
    name = "Mike Johnson";
    bio = "Master barber with 15 years of experience";
    specialties = ["Haircut", "Beard Trim"];
  }), (2, {
    id = 2;
    name = "Sarah Williams";
    bio = "Specialist in classic shaves and grooming";
    specialties = ["Signature Shave", "Facial Treatment"];
  }), (3, {
    id = 3;
    name = "David Martinez";
    bio = "Expert in modern styles and treatments";
    specialties = ["Haircut", "Facial Treatment"];
  })]);

  let bookings = Map.empty<Nat, Booking>();

  public shared ({ caller }) func addService(service : Service.Service) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can add services.");
    };
    services.add(service.id, service);
  };

  public shared ({ caller }) func updateService(service : Service.Service) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can update services.");
    };
    if (not services.containsKey(service.id)) {
      Runtime.trap("Service does not exist.");
    };
    services.add(service.id, service);
  };

  public shared ({ caller }) func deleteService(serviceId : Nat) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can delete services.");
    };
    if (not services.containsKey(serviceId)) {
      Runtime.trap("Service does not exist.");
    };
    services.remove(serviceId);
  };

  public query ({ caller }) func getService(serviceId : Nat) : async Service.Service {
    switch (services.get(serviceId)) {
      case (null) { Runtime.trap("Service does not exist.") };
      case (?service) { service };
    };
  };

  public query func getAllServices() : async [Service.Service] {
    services.values().toArray();
  };

  public shared ({ caller }) func addBarber(barber : Barber) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can add barbers.");
    };
    barbers.add(barber.id, barber);
  };

  public shared ({ caller }) func updateBarber(barber : Barber) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can update barbers.");
    };
    if (not barbers.containsKey(barber.id)) {
      Runtime.trap("Barber does not exist.");
    };
    barbers.add(barber.id, barber);
  };

  public shared ({ caller }) func deleteBarber(barberId : Nat) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can delete barbers.");
    };
    if (not barbers.containsKey(barberId)) {
      Runtime.trap("Barber does not exist.");
    };
    barbers.remove(barberId);
  };

  public query ({ caller }) func getBarber(barberId : Nat) : async Barber {
    switch (barbers.get(barberId)) {
      case (null) { Runtime.trap("Barber does not exist.") };
      case (?barber) { barber };
    };
  };

  public query ({ caller }) func getAllBarbers() : async [Barber] {
    barbers.values().toArray();
  };

  public query ({ caller }) func getBarberByName(barberName : Text) : async [Barber] {
    barbers.filter(func(_, barber) { barber.name.contains(#text barberName) }).values().toArray();
  };

  public query ({ caller }) func getBarbersBySpecialty(specialty : Text) : async [Barber] {
    barbers.filter(func(_, barber) { barber.specialties.find(func(s) { s == specialty }) != null }).values().toArray();
  };

  public shared ({ caller }) func createBooking(booking : Booking) : async Nat {
    if (not services.containsKey(booking.serviceId)) {
      Runtime.trap("Invalid service ID.");
    };
    if (not barbers.containsKey(booking.barberId)) {
      Runtime.trap("Invalid barber ID.");
    };

    let newBooking : Booking = {
      booking with
      state = #pending;
    };

    let id = nextBookingId;
    nextBookingId += 1;
    bookings.add(id, newBooking);
    id;
  };

  public shared ({ caller }) func updateBooking(id : Nat, updatedBooking : Booking) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can update bookings.");
    };

    if (not bookings.containsKey(id)) {
      Runtime.trap("Booking does not exist.");
    };

    if (not services.containsKey(updatedBooking.serviceId)) {
      Runtime.trap("Invalid service ID.");
    };

    if (not barbers.containsKey(updatedBooking.barberId)) {
      Runtime.trap("Invalid barber ID.");
    };

    let newBooking : Booking = {
      updatedBooking with
      state = #confirmed;
    };

    bookings.add(id, newBooking);
  };

  public shared ({ caller }) func deleteBooking(id : Nat) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can delete bookings.");
    };
    if (not bookings.containsKey(id)) {
      Runtime.trap("Booking does not exist.");
    };
    bookings.remove(id);
  };

  public query ({ caller }) func getBooking(id : Nat) : async Booking {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can view bookings.");
    };
    switch (bookings.get(id)) {
      case (null) { Runtime.trap("Booking does not exist."); };
      case (?booking) { booking };
    };
  };

  public query ({ caller }) func getAllBookings() : async [Booking] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can view all bookings.");
    };
    bookings.values().toArray();
  };

  public query ({ caller }) func getBookingsByState(state : { #pending; #confirmed; #completed; #cancelled }) : async [Booking] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can view bookings.");
    };
    bookings.filter(func(_, booking) { booking.state == state }).values().toArray();
  };

  public query ({ caller }) func getBookingByCustomerName(customerName : Text) : async [Booking] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can view bookings.");
    };
    bookings.filter(func(_, booking) { booking.customerName == customerName }).values().toArray();
  };

  public query ({ caller }) func getBookingsByDate(date : Text) : async [Booking] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can view bookings.");
    };
    bookings.values().toArray().filter(func(booking) { booking.preferredDate == date });
  };

  public query ({ caller }) func searchServicesByName(name : Text) : async [Service.Service] {
    services.values().toArray().filter(func(service) { service.name.contains(#text name) });
  };

  public query ({ caller }) func getSortedByPrice() : async [Service.Service] {
    services.values().toArray().sort(Service.compareByPrice);
  };

  public query ({ caller }) func sortByDurationAscending() : async [Service.Service] {
    services.values().toArray().sort(Service.compareByPrice);
  };

  public query ({ caller }) func sortByDurationDescending() : async [Service.Service] {
    services.values().toArray().reverse();
  };
};
