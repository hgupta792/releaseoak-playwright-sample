import { z } from 'zod';

/**
 * Response contracts for the Booking API. Parsing every response through these
 * means a renamed, missing or wrongly typed field fails the test with a clear
 * message, even when the status code is still 200.
 */
const isoDate = z.iso.date();

export const bookingSchema = z.strictObject({
  firstname: z.string(),
  lastname: z.string(),
  totalprice: z.number().int().nonnegative(),
  depositpaid: z.boolean(),
  bookingdates: z.strictObject({ checkin: isoDate, checkout: isoDate }),
  additionalneeds: z.string().optional(),
});

export const createdBookingSchema = z.strictObject({
  bookingid: z.number().int().positive(),
  booking: bookingSchema,
});

export const tokenSchema = z.strictObject({ token: z.string().min(1) });

export type BookingPayload = z.infer<typeof bookingSchema>;
export type CreatedBooking = z.infer<typeof createdBookingSchema>;
