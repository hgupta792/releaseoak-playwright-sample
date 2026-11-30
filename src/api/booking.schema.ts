import { z } from 'zod';

/**
 * Response contracts for the Booking API. A missing, renamed or wrongly typed
 * field fails the test with a clear message, even when the status is 200.
 * Extra fields are allowed: adding a field is not a breaking change for clients.
 */
const isoDate = z.iso.date();

export const bookingSchema = z.object({
  firstname: z.string(),
  lastname: z.string(),
  totalprice: z.number().int().nonnegative(),
  depositpaid: z.boolean(),
  bookingdates: z.object({ checkin: isoDate, checkout: isoDate }),
  additionalneeds: z.string().optional(),
});

export const createdBookingSchema = z.object({
  bookingid: z.number().int().positive(),
  booking: bookingSchema,
});

export const tokenSchema = z.object({ token: z.string().min(1) });

export type BookingPayload = z.infer<typeof bookingSchema>;
export type CreatedBooking = z.infer<typeof createdBookingSchema>;
