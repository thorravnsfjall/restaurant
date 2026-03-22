export type Page =
  | 'home'
  | 'menu'
  | 'cocktails'
  | 'events'
  | 'locations'
  | 'signin'
  | 'signup'
  | 'portal-dashboard'
  | 'portal-rewards'
  | 'portal-offers'
  | 'portal-reservations'
  | 'portal-events'
  | 'portal-referrals'
  | 'portal-history'
  | 'portal-profile'
  | 'admin-dashboard'
  | 'admin-members'
  | 'admin-offers'
  | 'admin-reservations'
  | 'admin-events'
  | 'admin-rewards'
  | 'admin-analytics'
  | 'admin-activity'
  | 'admin-referrals'
  | 'admin-orders'
  | 'admin-table-map';

export interface Location {
  id: string;
  name: string;
  neighborhood: string;
  address: string;
  phone: string;
  hours: Record<string, string>;
  description: string;
  image_url: string | null;
  created_at: string;
}

export interface MembershipTier {
  id: string;
  name: string;
  min_points: number;
  color: string;
  benefits: string[];
}

export interface Member {
  id: string;
  user_id: string;
  name: string;
  email: string;
  phone: string;
  tier: string;
  points: number;
  total_points: number;
  referral_code: string;
  birthday: string | null;
  preferred_location_id: string | null;
  created_at: string;
}

export interface PointsEntry {
  id: string;
  member_id: string;
  points_change: number;
  reason: string;
  created_at: string;
}

export interface Reward {
  id: string;
  name: string;
  description: string;
  points_cost: number;
  category: string;
  tier_required: string;
  active: boolean;
}

export interface RewardRedemption {
  id: string;
  member_id: string;
  reward_id: string;
  redeemed_at: string;
  status: string;
}

export interface Offer {
  id: string;
  title: string;
  description: string;
  discount_type: string;
  valid_until: string;
  tier_required: string;
  active: boolean;
}

export interface OfferClaim {
  id: string;
  member_id: string;
  offer_id: string;
  claimed_at: string;
}

export interface Booking {
  id: string;
  member_id: string | null;
  location_id: string | null;
  booking_date: string;
  booking_time: string;
  party_size: number;
  occasion: string;
  special_requests: string;
  status: string;
  add_ons: string[];
  guest_name: string;
  guest_phone: string;
  created_at: string;
}

export interface Event {
  id: string;
  title: string;
  description: string;
  event_date: string;
  location_id: string | null;
  ticket_price: number;
  capacity: number;
  member_only: boolean;
  image_url: string | null;
  created_at: string;
}

export interface EventRegistration {
  id: string;
  member_id: string;
  event_id: string;
  registered_at: string;
  status: string;
}

export interface Referral {
  id: string;
  referrer_id: string;
  referred_email: string;
  status: string;
  points_awarded: number;
  created_at: string;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  tags: string[];
  image?: string;
}

export interface CocktailItem {
  id: string;
  name: string;
  description: string;
  price: number;
  spirit: string;
  ingredients: string[];
  image?: string;
}

export interface RestaurantTable {
  id: string;
  table_number: string;
  section: string;
  capacity: number;
  status: string;
  notes: string;
}

export interface StaffMember {
  id: string;
  name: string;
  role: string;
  section: string;
  email: string;
  active: boolean;
}

export interface DBMenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  tags: string[];
  is_active: boolean;
  is_best_seller: boolean;
  is_chef_special: boolean;
  is_high_margin: boolean;
  is_seasonal: boolean;
  display_order: number;
}

export interface DBDrinkItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  subcategory: string;
  spirit: string;
  tags: string[];
  is_active: boolean;
  is_best_seller: boolean;
  is_high_margin: boolean;
  display_order: number;
}

export interface OrderItem {
  id: string;
  order_id: string;
  item_name: string;
  item_category: string;
  item_type: 'food' | 'drink';
  quantity: number;
  unit_price: number;
  total_price: number;
  notes: string;
}

export interface Order {
  id: string;
  location_id: string | null;
  member_id: string | null;
  guest_name: string;
  table_number: string;
  service_type: string;
  order_type: string;
  status: string;
  discount_pct: number;
  discount_reason: string;
  total_amount: number;
  items: string[];
  notes: string;
  covers: number;
  created_at: string;
  completed_at: string | null;
}
