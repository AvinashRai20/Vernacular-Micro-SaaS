import mongoose from 'mongoose'

export type UserRole = 'admin' | 'user'

const UserSchema = new mongoose.Schema(
  {
    email: { type: String, unique: true, required: true, index: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['admin', 'user'], default: 'user', required: true }
  },
  { timestamps: true }
)

export const User = mongoose.model('User', UserSchema)

// Minimal scaffolds for the other modules
const SubscriptionPlanSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    priceCents: { type: Number, required: true },
    currency: { type: String, default: 'INR' },
    interval: { type: String, default: 'month' }
  },
  { timestamps: true }
)
export const SubscriptionPlan = mongoose.model('SubscriptionPlan', SubscriptionPlanSchema)

const CustomerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    phone: { type: String },
    email: { type: String },
    gstNumber: { type: String }
  },
  { timestamps: true }
)
export const Customer = mongoose.model('Customer', CustomerSchema)

const InvoiceLineSchema = new mongoose.Schema(
  {
    description: { type: String, required: true },
    qty: { type: Number, required: true },
    unitPriceCents: { type: Number, required: true },
    lineTotalCents: { type: Number, required: true }
  },
  { _id: false }
)

const InvoiceSchema = new mongoose.Schema(
  {
    customerId: { type: String, required: true, index: true },
    status: { type: String, enum: ['draft', 'paid', 'void'], default: 'draft' },
    currency: { type: String, default: 'INR' },
    subtotalCents: { type: Number, required: true },
    taxCents: { type: Number, required: true },
    totalCents: { type: Number, required: true },
    gstEnabled: { type: Boolean, default: false },
    lines: { type: [InvoiceLineSchema], default: [] as any[] }
  },
  { timestamps: true }
)
export const Invoice = mongoose.model('Invoice', InvoiceSchema)

const InventoryItemSchema = new mongoose.Schema(
  {
    sku: { type: String, unique: true, required: true, index: true },
    name: { type: String, required: true },
    quantity: { type: Number, default: 0 },
    unitPriceCents: { type: Number, required: true }
  },
  { timestamps: true }
)
export const InventoryItem = mongoose.model('InventoryItem', InventoryItemSchema)

const ReminderTemplateSchema = new mongoose.Schema(
  {
    key: { type: String, unique: true, required: true, index: true },
    message: { type: String, required: true }
  },
  { timestamps: true }
)
export const ReminderTemplate = mongoose.model('ReminderTemplate', ReminderTemplateSchema)

export type PaymentProvider = 'stripe' | 'qr'
export type PaymentStatus = 'pending' | 'succeeded' | 'failed'

const PaymentSchema = new mongoose.Schema(
  {
    provider: { type: String, enum: ['stripe', 'qr'], required: true },
    status: { type: String, enum: ['pending', 'succeeded', 'failed'], required: true },
    externalId: { type: String, unique: true, sparse: true },
    invoiceId: { type: String, index: true }
  },
  { timestamps: true }
)
export const Payment = mongoose.model('Payment', PaymentSchema)

