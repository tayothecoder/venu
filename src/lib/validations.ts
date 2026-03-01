import { z } from "zod"

export const bookingSchema = z.object({
  customerName: z.string().min(1).max(100),
  customerEmail: z.string().email().max(200).optional().or(z.literal("")),
  customerPhone: z.string().max(20).optional().or(z.literal("")),
  partySize: z.number().int().min(1).max(20),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  timeSlot: z.string().regex(/^\d{2}:\d{2}$/),
  notes: z.string().max(500).optional().or(z.literal("")),
  dietaryNotes: z.string().max(500).optional().or(z.literal("")),
  specialOccasion: z.string().max(100).optional().or(z.literal("")),
})

export const tenantSetupSchema = z.object({
  name: z.string().min(1).max(100),
  slug: z.string().min(1).max(50).regex(/^[a-z0-9-]+$/),
  phone: z.string().max(20).optional().or(z.literal("")),
  email: z.string().email().max(200).optional().or(z.literal("")),
  address: z.string().max(300).optional().or(z.literal("")),
  city: z.string().max(100).optional().or(z.literal("")),
  postcode: z.string().max(20).optional().or(z.literal("")),
  description: z.string().max(1000).optional().or(z.literal("")),
  isHotel: z.boolean().optional(),
  currency: z.string().max(3).optional(),
  serviceCharge: z.number().min(0).max(30).optional(),
  primaryColor: z.string().max(7).optional(),
  secondaryColor: z.string().max(7).optional(),
  venueName: z.string().min(1).max(100),
  venueType: z.string().min(1).max(50),
  adminName: z.string().min(1).max(100),
  adminEmail: z.string().email().max(200),
  adminPassword: z.string().min(8).max(100),
})

export const tenantSettingsSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  phone: z.string().max(20).optional(),
  email: z.string().email().max(200).optional(),
  website: z.string().max(300).optional(),
  address: z.string().max(300).optional(),
  city: z.string().max(100).optional(),
  postcode: z.string().max(20).optional(),
  description: z.string().max(1000).optional(),
  primaryColor: z.string().max(7).optional(),
  secondaryColor: z.string().max(7).optional(),
  serviceCharge: z.number().min(0).max(30).optional(),
})

export const bookingUpdateSchema = z.object({
  status: z.enum(["confirmed", "seated", "completed", "cancelled", "no_show"]).optional(),
  tableId: z.string().max(50).optional().nullable(),
  notes: z.string().max(500).optional(),
})
