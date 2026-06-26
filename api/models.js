const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// ============================
// USER SCHEMA
// ============================
const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 6 },
  phone: { type: String, trim: true },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  status: { type: String, enum: ['active', 'suspended', 'banned'], default: 'active' },
  isActive: { type: Boolean, default: true },
  isVerified: { type: Boolean, default: false },
  avatar: { type: String },
  totalSpent: { type: Number, default: 0 },
  totalTransactions: { type: Number, default: 0 },
  bannedAt: { type: Date },
  bannedReason: { type: String },
  suspendedUntil: { type: Date },
  createdAt: { type: Date, default: Date.now },
  lastLogin: { type: Date }
});

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// ============================
// PLAN SCHEMA
// ============================
const planSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String },
  priceUSD: { type: Number, required: true },
  promoPrice: { type: Number },
  isPromo: { type: Boolean, default: false },
  promoEndsAt: { type: Date },
  features: [{ type: String }],
  isPopular: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  processingDays: { type: Number, default: 3 }
});

// ============================
// SERVICE SCHEMA
// ============================
const serviceSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true, lowercase: true },
  description: { type: String },
  category: {
    type: String,
    enum: ['ai', 'streaming', 'music', 'software', 'gaming', 'internet', 'cloud', 'hosting', 'website', 'education', 'productivity', 'developer', 'marketing', 'security', 'social', 'business', 'health', 'books', 'finance', 'ecommerce', 'other'],
    default: 'other'
  },
  imageUrl: { type: String },
  logoUrl: { type: String },
  color: { type: String, default: '#2463FF' },
  plans: [planSchema],
  isActive: { type: Boolean, default: true },
  isFeatured: { type: Boolean, default: false },
  priority: { type: Number, default: 0 },
  // Popularity & Ranking
  views: { type: Number, default: 0 },
  clicks: { type: Number, default: 0 },
  purchases: { type: Number, default: 0 },
  favorites: { type: Number, default: 0 },
  popularityScore: { type: Number, default: 0 },
  totalSales: { type: Number, default: 0 },
  // SEO & Search
  keywords: [{ type: String }],
  // Pricing
  currency: { type: String, default: 'USD' },
  country: { type: String },
  // Auto-price
  priceUpdateMode: { type: String, enum: ['manual', 'auto'], default: 'manual' },
  lastPriceUpdate: { type: Date },
  priceUpdateFrequency: { type: String, enum: ['daily', 'weekly', 'monthly'], default: 'weekly' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

serviceSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  // Auto-calculate popularity score
  this.popularityScore = (this.purchases * 10) + (this.clicks * 2) + (this.views * 0.5) + (this.favorites * 5) + (this.priority * 20);
  next();
});

// Full-text search index
serviceSchema.index({ name: 'text', description: 'text', keywords: 'text' });

// ============================
// PAYMENT SCHEMA
// ============================
const paymentSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true },
  plan: {
    name: { type: String, required: true },
    priceUSD: { type: Number, required: true },
    priceMZN: { type: Number, required: true }
  },
  targetAccount: { type: String, required: true },
  status: {
    type: String,
    enum: ['PENDENTE', 'EM_PROCESSAMENTO', 'APROVADO', 'CONCLUIDO', 'REJEITADO'],
    default: 'PENDENTE'
  },
  paymentMethod: { type: String, enum: ['eMola', 'mKesh', 'bank_transfer'], default: 'eMola' },
  emolaNumber: { type: String },
  proof: { type: String },
  exchangeRate: { type: Number },
  notes: { type: String },
  adminNotes: { type: String },
  rejectionReason: { type: String },
  transactionId: { type: String, unique: true, sparse: true },
  autoApproved: { type: Boolean, default: false },
  processedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  processedAt: { type: Date },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

paymentSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  if (!this.transactionId) {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    this.transactionId = `MP${timestamp}${random}`;
  }
  next();
});

// ============================
// NOTIFICATION SCHEMA
// ============================
const notificationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: { type: String, enum: ['info', 'success', 'warning', 'error'], default: 'info' },
  isRead: { type: Boolean, default: false },
  relatedPayment: { type: mongoose.Schema.Types.ObjectId, ref: 'Payment' },
  createdAt: { type: Date, default: Date.now }
});

// ============================
// EXCHANGE RATE SCHEMA
// ============================
const exchangeRateSchema = new mongoose.Schema({
  baseCurrency: { type: String, required: true, default: 'USD' },
  rates: { type: Map, of: Number },
  lastUpdated: { type: Date, default: Date.now },
  source: { type: String, default: 'ExchangeRate-API' }
});

// ============================
// ADMIN LOG SCHEMA
// ============================
const adminLogSchema = new mongoose.Schema({
  admin: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  action: { type: String, required: true },
  target: { type: String },
  targetId: { type: mongoose.Schema.Types.ObjectId },
  details: { type: String },
  ip: { type: String },
  createdAt: { type: Date, default: Date.now }
});

// ============================
// EXPORTS
// ============================
const User = mongoose.model('User', userSchema);
const Service = mongoose.model('Service', serviceSchema);
const Payment = mongoose.model('Payment', paymentSchema);
const Notification = mongoose.model('Notification', notificationSchema);
const ExchangeRate = mongoose.model('ExchangeRate', exchangeRateSchema);
const AdminLog = mongoose.model('AdminLog', adminLogSchema);

module.exports = { User, Service, Payment, Notification, ExchangeRate, AdminLog };
