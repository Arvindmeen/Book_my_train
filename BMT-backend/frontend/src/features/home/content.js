import {
  CreditCard,
  LayoutDashboard,
  MailCheck,
  RotateCcw,
  Search,
  Ticket,
  UserRound,
  Users,
} from 'lucide-react';
import { MAX_DAYS_AHEAD } from '@/features/search/dates';
import { MAX_PASSENGERS } from '@/features/booking/status';

/**
 * Landing page copy. Everything here must stay true to what the app and backend do:
 * routes are ones the seeded network actually serves, and the rules match booking-service.
 */

/** Routes with regular trains in the network. `known` names a train the route is known for. */
export const POPULAR_ROUTES = [
  { from: { code: 'NDLS', name: 'New Delhi' }, to: { code: 'HWH', name: 'Howrah' }, city: 'Delhi → Kolkata', known: 'Rajdhani Express' },
  { from: { code: 'NDLS', name: 'New Delhi' }, to: { code: 'BSB', name: 'Varanasi' }, city: 'Delhi → Varanasi', known: 'Vande Bharat' },
  { from: { code: 'NDLS', name: 'New Delhi' }, to: { code: 'SVDK', name: 'Katra' }, city: 'Delhi → Katra', known: 'Vande Bharat' },
  { from: { code: 'MAS', name: 'Chennai Central' }, to: { code: 'SBC', name: 'Bengaluru' }, city: 'Chennai → Bengaluru', known: 'Vande Bharat' },
  { from: { code: 'NDLS', name: 'New Delhi' }, to: { code: 'LKO', name: 'Lucknow' }, city: 'Delhi → Lucknow', known: 'Swarna Shatabdi' },
  { from: { code: 'NDLS', name: 'New Delhi' }, to: { code: 'JP', name: 'Jaipur' }, city: 'Delhi → Jaipur', known: 'Vande Bharat' },
  { from: { code: 'NDLS', name: 'New Delhi' }, to: { code: 'CDG', name: 'Chandigarh' }, city: 'Delhi → Chandigarh', known: 'Kalka Shatabdi' },
  { from: { code: 'NDLS', name: 'New Delhi' }, to: { code: 'DDN', name: 'Dehradun' }, city: 'Delhi → Dehradun', known: 'Jan Shatabdi' },
];

export const STEPS = [
  { icon: Search, title: 'Search', text: 'Pick your stations and date. Results show every train with live seats per class.' },
  { icon: Users, title: 'Add travellers', text: `Up to ${MAX_PASSENGERS} people per booking. We seat your group together.` },
  { icon: CreditCard, title: 'Pay securely', text: 'UPI, cards or net banking through Razorpay. Seats are held while you pay.' },
  { icon: MailCheck, title: 'Travel', text: 'Your e-ticket is in My trips and your inbox the moment it is confirmed.' },
];

/** What a free account adds, for the guest card next to the PNR check. */
export const MEMBER_PERKS = [
  'Book tickets and keep every e-ticket in one place',
  'Waitlisted seats confirmed automatically, with an e-mail when they are',
  'Cancel in two taps, with paid tickets refunded in full',
  'A saved berth preference for faster checkout',
];

export const QUICK_LINKS = [
  { to: '/trips', icon: Ticket, title: 'My trips', text: 'Tickets and e-tickets' },
  { to: '/trips', icon: RotateCcw, title: 'Cancel a ticket', text: 'Full refund on paid tickets' },
  { to: '/account', icon: UserRound, title: 'Account', text: 'Profile and berth preference' },
];

export const ADMIN_LINK = { to: '/admin', icon: LayoutDashboard, title: 'Admin console', text: 'Trains, schedules, bookings' };

/** Classes in the order travellers usually compare them, cheapest to most comfortable. */
export const CLASSES = [
  { code: '2S', name: 'Second Sitting', kind: 'Seat', bestFor: 'Short day trips on a budget', text: 'Basic reserved seating. The cheapest way to make a short day trip.' },
  { code: 'SL', name: 'Sleeper', kind: 'Berth', bestFor: 'Overnight journeys on a budget', text: 'Non-AC berths with fans. The popular budget choice for overnight journeys.' },
  { code: 'CC', name: 'AC Chair Car', kind: 'Seat', bestFor: 'Day trains such as Shatabdi and Vande Bharat', text: 'Air-conditioned reclining seats, usually with a meal on premium day trains.' },
  { code: '3A', name: 'AC 3 Tier', kind: 'Berth', bestFor: 'Long journeys at the best value', text: 'Air-conditioned, three berths a side, with bedding provided.' },
  { code: 'EC', name: 'Executive Chair Car', kind: 'Seat', bestFor: 'Business trips by day', text: 'Wider reclining seats with more legroom on premium day trains.' },
  { code: '2A', name: 'AC 2 Tier', kind: 'Berth', bestFor: 'Families and quieter nights', text: 'Two berths a side with curtains for privacy. Quieter and roomier than 3 Tier.' },
  { code: '1A', name: 'AC First Class', kind: 'Berth', bestFor: 'The most comfortable overnight travel', text: 'Lockable cabins of two or four berths, with the most space and privacy.' },
];

export const FAQS = [
  {
    q: 'How far in advance can I book?',
    a: `Up to ${MAX_DAYS_AHEAD} days before the journey date, as long as the train runs that day. The results page shows which days a train runs.`,
  },
  {
    q: 'What happens if the train is full?',
    a: 'You can still book a waitlisted ticket. When a confirmed passenger cancels, waitlisted travellers are moved up and confirmed automatically, in the order they booked. Check where you are any time with your PNR.',
  },
  {
    q: 'How do I cancel, and how much do I get back?',
    a: 'Open the ticket in My trips and choose Cancel booking. Paid tickets are refunded in full to the original payment method. The exact amount is shown before you confirm.',
  },
  {
    q: 'Money was taken but I have no ticket. What now?',
    a: 'Open My trips first: if the payment went through, the booking confirms within a few moments. If it did not complete, the held seats are released after 10 minutes and any amount your bank held is returned to you.',
  },
  {
    q: 'Can I choose my seat?',
    a: 'You choose a berth preference for each traveller and we allocate the best matching seats, keeping your group in one coach where possible. Travellers aged 60 or over get a lower berth when they have no preference.',
  },
  {
    q: 'Do I need to print my ticket?',
    a: 'No. The e-ticket in My trips or in your e-mail is enough, along with a valid photo ID for each traveller. You can print it from the ticket page if you prefer paper.',
  },
];
