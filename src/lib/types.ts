export type UserRole = "admin" | "staff" | "customer";

export type Profile = {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  bonus_balance: number;
  discount_percent: number;
  phone: string | null;
  created_at: string;
};

export type Room = {
  id: string;
  room_number: string;
  room_type: string;
  price_per_night: number;
  status: "available" | "occupied" | "maintenance";
  description: string | null;
  max_guests: number;
};

export type ReservationStatus =
  | "pending"
  | "confirmed"
  | "checked_in"
  | "checked_out"
  | "cancelled";

export type Reservation = {
  id: string;
  room_id: string;
  customer_id: string;
  staff_id: string | null;
  check_in: string;
  check_out: string;
  status: ReservationStatus;
  guests_count: number;
  discount_percent: number;
  total_amount: number;
  notes: string | null;
  created_at: string;
  rooms?: Room;
  customer?: Profile;
};

export type BonusTransaction = {
  id: string;
  employee_id: string;
  amount: number;
  reason: string | null;
  given_by: string;
  created_at: string;
  employee?: Profile;
};

export type DiscountGrant = {
  id: string;
  customer_id: string;
  discount_percent: number;
  reason: string | null;
  given_by: string;
  created_at: string;
  customer?: Profile;
};
