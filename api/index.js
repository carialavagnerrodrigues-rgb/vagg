require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
const axios = require('axios');

const { User, Service, Payment, Notification, ExchangeRate, AdminLog } = require('./models');

const app = express();
const JWT_SECRET = process.env.JWT_SECRET || 'mepay_secret_fallback';

// ============================
// MIDDLEWARE
// ============================
app.use(cors());
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));

// ============================
// MONGODB CONNECTION (cached for serverless)
// ============================
let cachedConn = null;
async function connectDB() {
  if (cachedConn && mongoose.connection.readyState === 1) return cachedConn;
  const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/mepay';
  cachedConn = await mongoose.connect(MONGODB_URI, { bufferCommands: false });
  return cachedConn;
}

// ============================
// MULTER CONFIG (memory storage for Vercel — no disk)
// ============================
const upload = multer({
  storage: multer.memoryStorage(),
  fileFilter: (req, file, cb) => {
    const allowed = ['image/jpeg','image/jpg','image/png','image/gif','image/webp','image/svg+xml','application/pdf'];
    allowed.includes(file.mimetype) ? cb(null, true) : cb(new Error('Tipo inválido'));
  },
  limits: { fileSize: 10 * 1024 * 1024 }
});

// ============================
// INPUT SANITIZER
// ============================
function sanitize(str) {
  if (typeof str !== 'string') return str;
  return str.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
            .replace(/[<>]/g, '').trim();
}

// ============================
// AUTH MIDDLEWARE
// ============================
const authenticate = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ error: 'Token não fornecido' });
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');
    if (!user) return res.status(401).json({ error: 'Utilizador não encontrado' });
    if (user.status === 'banned') return res.status(403).json({ error: 'Conta banida. Contacte o suporte.' });
    if (!user.isActive) return res.status(401).json({ error: 'Conta inativa' });
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Token inválido ou expirado' });
  }
};

const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Acesso negado' });
  next();
};

// ============================
// HELPERS
// ============================
const createNotification = async (userId, title, message, type = 'info', paymentId = null) => {
  try {
    await new Notification({ user: userId, title, message, type, relatedPayment: paymentId }).save();
  } catch (e) { console.error('Notif error:', e.message); }
};

const logAdminAction = async (adminId, action, target, targetId, details, ip) => {
  try {
    await new AdminLog({ admin: adminId, action, target, targetId, details, ip }).save();
  } catch (e) {}
};

function normalizeText(str) {
  return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

// ============================
// EXCHANGE RATE UPDATER
// ============================
async function updateExchangeRates() {
  try {
    const apiKey = process.env.EXCHANGE_API_KEY;
    const apiUrl = process.env.EXCHANGE_API_URL;
    if (!apiKey || apiKey === 'sua_chave_aqui') return;
    const response = await axios.get(`${apiUrl}/${apiKey}/latest/USD`);
    if (response.data.result === 'success') {
      const rates = response.data.conversion_rates;
      await ExchangeRate.findOneAndUpdate(
        { baseCurrency: 'USD' },
        { baseCurrency: 'USD', rates: new Map(Object.entries(rates)), lastUpdated: new Date(), source: 'ExchangeRate-API v6' },
        { upsert: true, new: true }
      );
    }
  } catch (error) { console.error('Rate update error:', error.message); }
}

// ============================
// DB CONNECT MIDDLEWARE
// ============================
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (e) {
    res.status(500).json({ error: 'Erro de ligação à base de dados' });
  }
});

// ============================
// PUBLIC STATS
// ============================
app.get('/api/stats/public', async (req, res) => {
  try {
    const totalServices = await Service.countDocuments({ isActive: true });
    const rate = await ExchangeRate.findOne({ baseCurrency: 'USD' });
    const mznRate = rate ? (rate.rates.get('MZN') || 63.5) : 63.5;
    res.json({ totalServices, mznRate, lastUpdated: rate?.lastUpdated });
  } catch (e) { res.json({ totalServices: 0, mznRate: 63.5 }); }
});

// ============================
// AUTH ROUTES
// ============================
app.post('/api/auth/register', async (req, res) => {
  try {
    const name = sanitize(req.body.name || '');
    const email = sanitize(req.body.email || '');
    const phone = sanitize(req.body.phone || '');
    const { password } = req.body;

    if (!name || !email || !password) return res.status(400).json({ error: 'Nome, email e senha são obrigatórios' });
    if (password.length < 6) return res.status(400).json({ error: 'A senha deve ter pelo menos 6 caracteres' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'Email inválido' });

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) return res.status(400).json({ error: 'Este email já está registado' });

    const user = new User({ name, email, password, phone });
    await user.save();
    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '7d' });
    await createNotification(user._id, 'Bem-vindo ao MEPAY', `Olá ${name}! A sua conta foi criada com sucesso.`, 'success');

    res.status(201).json({
      message: 'Conta criada com sucesso', token,
      user: { id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role, isVerified: user.isVerified, totalSpent: user.totalSpent, totalTransactions: user.totalTransactions, createdAt: user.createdAt }
    });
  } catch (error) {
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const email = sanitize(req.body.email || '');
    const { password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email e senha são obrigatórios' });

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return res.status(401).json({ error: 'Credenciais inválidas' });
    if (user.status === 'banned') return res.status(403).json({ error: 'Conta banida. Contacte o suporte.' });
    if (!user.isActive) return res.status(401).json({ error: 'Conta desativada' });

    const isMatch = await user.comparePassword(password);
    if (!isMatch) return res.status(401).json({ error: 'Credenciais inválidas' });

    user.lastLogin = new Date();
    await user.save();
    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '7d' });

    res.json({
      message: 'Login efectuado com sucesso', token,
      user: { id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role, isVerified: user.isVerified, totalSpent: user.totalSpent, totalTransactions: user.totalTransactions, createdAt: user.createdAt, lastLogin: user.lastLogin }
    });
  } catch (error) {
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

app.get('/api/auth/me', authenticate, async (req, res) => {
  const user = await User.findById(req.user._id).select('-password');
  res.json({ user });
});

app.put('/api/auth/profile', authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (req.body.name) user.name = sanitize(req.body.name);
    if (req.body.phone) user.phone = sanitize(req.body.phone);
    await user.save();
    res.json({ message: 'Perfil atualizado', user: { name: user.name, phone: user.phone } });
  } catch (e) { res.status(500).json({ error: 'Erro interno' }); }
});

app.put('/api/auth/password', authenticate, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id);
    if (!await user.comparePassword(currentPassword)) return res.status(400).json({ error: 'Senha atual incorreta' });
    if (newPassword.length < 6) return res.status(400).json({ error: 'Mínimo 6 caracteres' });
    user.password = newPassword;
    await user.save();
    res.json({ message: 'Senha alterada com sucesso' });
  } catch (e) { res.status(500).json({ error: 'Erro interno' }); }
});

// ============================
// SERVICES ROUTES
// ============================
app.get('/api/services', async (req, res) => {
  try {
    const { category, featured, sort = 'popular', limit = 100, page = 1 } = req.query;
    const filter = { isActive: true };
    if (category && category !== 'all') filter.category = category;
    if (featured === 'true') filter.isFeatured = true;

    let sortObj = {};
    if (sort === 'popular') sortObj = { popularityScore: -1, totalSales: -1 };
    else if (sort === 'newest') sortObj = { createdAt: -1 };
    else if (sort === 'name') sortObj = { name: 1 };

    const total = await Service.countDocuments(filter);
    const services = await Service.find(filter)
      .sort(sortObj)
      .skip((parseInt(page) - 1) * parseInt(limit))
      .limit(parseInt(limit));

    res.json({ services, total, page: parseInt(page) });
  } catch (e) { res.status(500).json({ error: 'Erro interno' }); }
});

app.get('/api/services/search', async (req, res) => {
  try {
    const { q = '', category, limit = 30 } = req.query;
    const filter = { isActive: true };
    if (category && category !== 'all') filter.category = category;

    if (q.trim()) {
      const regexResults = await Service.find({
        ...filter,
        $or: [
          { name: { $regex: q, $options: 'i' } },
          { description: { $regex: q, $options: 'i' } },
          { keywords: { $regex: q, $options: 'i' } }
        ]
      }).sort({ popularityScore: -1 }).limit(parseInt(limit));
      return res.json({ services: regexResults, total: regexResults.length });
    }

    const services = await Service.find(filter).sort({ popularityScore: -1 }).limit(parseInt(limit));
    res.json({ services, total: services.length });
  } catch (e) { res.status(500).json({ error: 'Erro interno' }); }
});

app.post('/api/services/:id/view', async (req, res) => {
  try {
    await Service.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } });
    res.json({ ok: true });
  } catch (e) { res.json({ ok: false }); }
});

app.post('/api/services/:id/click', async (req, res) => {
  try {
    await Service.findByIdAndUpdate(req.params.id, { $inc: { clicks: 1 } });
    res.json({ ok: true });
  } catch (e) { res.json({ ok: false }); }
});

app.get('/api/services/popular', async (req, res) => {
  try {
    const services = await Service.find({ isActive: true }).sort({ popularityScore: -1, totalSales: -1 }).limit(12);
    res.json({ services });
  } catch (e) { res.status(500).json({ error: 'Erro interno' }); }
});

app.get('/api/services/:id', async (req, res) => {
  try {
    const service = await Service.findOne({ _id: req.params.id, isActive: true });
    if (!service) return res.status(404).json({ error: 'Serviço não encontrado' });
    res.json({ service });
  } catch (e) { res.status(500).json({ error: 'Erro interno' }); }
});

// ============================
// EXCHANGE RATE
// ============================
app.get('/api/exchange-rate', async (req, res) => {
  try {
    const rate = await ExchangeRate.findOne({ baseCurrency: 'USD' });
    const mznRate = rate ? (rate.rates.get('MZN') || 63.5) : 63.5;
    res.json({ mznRate, lastUpdated: rate?.lastUpdated, source: rate?.source });
  } catch (e) { res.status(500).json({ error: 'Erro interno' }); }
});

// ============================
// PAYMENT ROUTES
// Note: Vercel uses memory storage; proof files stored as base64 in DB
// ============================
app.post('/api/payments', authenticate, upload.single('proof'), async (req, res) => {
  try {
    const { serviceId, planIndex, targetAccount, paymentMethod, notes } = req.body;
    if (!serviceId || planIndex === undefined || !targetAccount) return res.status(400).json({ error: 'Campos obrigatórios em falta' });

    const service = await Service.findById(serviceId);
    if (!service || !service.isActive) return res.status(404).json({ error: 'Serviço não encontrado' });

    const plan = service.plans[parseInt(planIndex)];
    if (!plan || !plan.isActive) return res.status(404).json({ error: 'Plano não encontrado' });

    const rateDoc = await ExchangeRate.findOne({ baseCurrency: 'USD' });
    const mznRate = rateDoc ? (rateDoc.rates.get('MZN') || 63.5) : 63.5;
    const effectivePrice = plan.isPromo && plan.promoPrice ? plan.promoPrice : plan.priceUSD;

    // Store proof as base64 data URL for Vercel (no disk)
    let proofData = null;
    if (req.file) {
      proofData = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
    }

    const payment = new Payment({
      user: req.user._id,
      service: service._id,
      plan: { name: plan.name, priceUSD: effectivePrice, priceMZN: Math.ceil(effectivePrice * mznRate) },
      targetAccount: sanitize(targetAccount),
      paymentMethod: paymentMethod || 'eMola',
      emolaNumber: process.env.EMOLA_NUMERO,
      proof: proofData,
      exchangeRate: mznRate,
      notes: sanitize(notes || ''),
      status: proofData ? 'CONCLUIDO' : 'PENDENTE',
      autoApproved: !!proofData,
      processedAt: proofData ? new Date() : undefined
    });

    await payment.save();
    await Service.findByIdAndUpdate(service._id, { $inc: { totalSales: 1, purchases: 1 } });

    if (proofData) {
      // Auto-confirm: update user stats
      await User.findByIdAndUpdate(req.user._id, { $inc: { totalSpent: payment.plan.priceMZN, totalTransactions: 1 } });
      await createNotification(req.user._id, '✅ Serviço Confirmado!', `O seu ${service.name} - ${plan.name} foi confirmado e será ativado na conta ${sanitize(targetAccount)} em breve.`, 'success', payment._id);
    } else {
      await createNotification(req.user._id, 'Pagamento Submetido', `O seu pagamento para ${service.name} - ${plan.name} foi submetido. Aguarde aprovação.`, 'info', payment._id);
    }

    res.status(201).json({
      message: 'Pagamento submetido com sucesso',
      payment: { id: payment._id, transactionId: payment.transactionId, status: payment.status, plan: payment.plan, createdAt: payment.createdAt }
    });
  } catch (error) {
    console.error('Payment error:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

app.get('/api/payments', authenticate, async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const filter = { user: req.user._id };
    if (status) filter.status = status;
    const total = await Payment.countDocuments(filter);
    const payments = await Payment.find(filter).populate('service', 'name slug color imageUrl logoUrl').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(parseInt(limit));
    res.json({ payments, total, page: parseInt(page), totalPages: Math.ceil(total / limit) });
  } catch (e) { res.status(500).json({ error: 'Erro interno' }); }
});

app.get('/api/payments/:id', authenticate, async (req, res) => {
  try {
    const payment = await Payment.findOne({ _id: req.params.id, user: req.user._id }).populate('service', 'name slug color imageUrl logoUrl');
    if (!payment) return res.status(404).json({ error: 'Não encontrado' });
    res.json({ payment });
  } catch (e) { res.status(500).json({ error: 'Erro interno' }); }
});

app.post('/api/payments/:id/proof', authenticate, upload.single('proof'), async (req, res) => {
  try {
    const payment = await Payment.findOne({ _id: req.params.id, user: req.user._id });
    if (!payment) return res.status(404).json({ error: 'Não encontrado' });
    if (!['PENDENTE', 'REJEITADO'].includes(payment.status)) return res.status(400).json({ error: 'Estado inválido para atualização' });
    if (!req.file) return res.status(400).json({ error: 'Ficheiro obrigatório' });
    const proofData = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
    payment.proof = proofData;
    payment.status = 'PENDENTE';
    await payment.save();
    res.json({ message: 'Comprovativo atualizado' });
  } catch (e) { res.status(500).json({ error: 'Erro interno' }); }
});

// ============================
// NOTIFICATIONS
// ============================
app.get('/api/notifications', authenticate, async (req, res) => {
  try {
    const notifications = await Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(20);
    const unreadCount = await Notification.countDocuments({ user: req.user._id, isRead: false });
    res.json({ notifications, unreadCount });
  } catch (e) { res.status(500).json({ error: 'Erro interno' }); }
});

app.put('/api/notifications/read-all', authenticate, async (req, res) => {
  await Notification.updateMany({ user: req.user._id, isRead: false }, { isRead: true });
  res.json({ message: 'Lidas' });
});

app.put('/api/notifications/:id/read', authenticate, async (req, res) => {
  await Notification.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, { isRead: true });
  res.json({ message: 'Lida' });
});

// ============================
// ADMIN ROUTES
// ============================
app.get('/api/admin/stats', authenticate, requireAdmin, async (req, res) => {
  try {
    const [totalUsers, totalPayments, totalServices, pendingPayments, todayPayments, revenueAgg, recentPayments, paymentsByStatus, topServices] = await Promise.all([
      User.countDocuments({ role: 'user' }),
      Payment.countDocuments(),
      Service.countDocuments({ isActive: true }),
      Payment.countDocuments({ status: 'PENDENTE' }),
      Payment.countDocuments({ createdAt: { $gte: new Date(new Date().setHours(0,0,0,0)) } }),
      Payment.aggregate([{ $match: { status: { $in: ['APROVADO','CONCLUIDO'] } } }, { $group: { _id: null, total: { $sum: '$plan.priceMZN' } } }]),
      Payment.find().populate('user','name email').populate('service','name slug imageUrl logoUrl color').sort({ createdAt: -1 }).limit(8),
      Payment.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Service.find({ isActive: true }).sort({ totalSales: -1, popularityScore: -1 }).limit(10).select('name totalSales purchases views popularityScore imageUrl')
    ]);

    res.json({ totalUsers, totalPayments, totalServices, totalRevenueMZN: revenueAgg[0]?.total || 0, pendingPayments, todayPayments, recentPayments, paymentsByStatus, topServices });
  } catch (e) { res.status(500).json({ error: 'Erro interno' }); }
});

app.get('/api/admin/payments', authenticate, requireAdmin, async (req, res) => {
  try {
    const { status, page = 1, limit = 15, search } = req.query;
    const filter = {};
    if (status && status !== 'all') filter.status = status;
    if (search) {
      const users = await User.find({ $or: [{ name: { $regex: search, $options: 'i' } }, { email: { $regex: search, $options: 'i' } }] }).select('_id');
      filter.$or = [{ user: { $in: users.map(u => u._id) } }, { transactionId: { $regex: search, $options: 'i' } }];
    }
    const total = await Payment.countDocuments(filter);
    const payments = await Payment.find(filter).populate('user','name email phone').populate('service','name slug imageUrl logoUrl color').sort({ createdAt: -1 }).skip((page-1)*limit).limit(parseInt(limit));
    res.json({ payments, total, page: parseInt(page), totalPages: Math.ceil(total/limit) });
  } catch (e) { res.status(500).json({ error: 'Erro interno' }); }
});

app.put('/api/admin/payments/:id/status', authenticate, requireAdmin, async (req, res) => {
  try {
    const { status, adminNotes, rejectionReason } = req.body;
    const validStatuses = ['PENDENTE','EM_PROCESSAMENTO','APROVADO','CONCLUIDO','REJEITADO'];
    if (!validStatuses.includes(status)) return res.status(400).json({ error: 'Estado inválido' });

    const payment = await Payment.findById(req.params.id).populate('user','name email').populate('service','name');
    if (!payment) return res.status(404).json({ error: 'Não encontrado' });

    const oldStatus = payment.status;
    payment.status = status;
    if (adminNotes) payment.adminNotes = adminNotes;
    if (rejectionReason) payment.rejectionReason = rejectionReason;
    if (['APROVADO','CONCLUIDO','REJEITADO'].includes(status)) { payment.processedBy = req.user._id; payment.processedAt = new Date(); }
    await payment.save();

    if (['APROVADO','CONCLUIDO'].includes(status) && !['APROVADO','CONCLUIDO'].includes(oldStatus)) {
      await User.findByIdAndUpdate(payment.user._id, { $inc: { totalSpent: payment.plan.priceMZN, totalTransactions: 1 } });
    }

    const notifMap = {
      'EM_PROCESSAMENTO': ['Pagamento em Processamento', `O seu pagamento para ${payment.service.name} está a ser processado.`, 'info'],
      'APROVADO': ['Pagamento Aprovado', `O seu pagamento para ${payment.service.name} - ${payment.plan.name} foi aprovado!`, 'success'],
      'CONCLUIDO': ['Serviço Ativado', `O seu serviço ${payment.service.name} foi ativado na conta ${payment.targetAccount}.`, 'success'],
      'REJEITADO': ['Pagamento Rejeitado', `O seu pagamento para ${payment.service.name} foi rejeitado. Motivo: ${rejectionReason || 'Comprovativo inválido'}.`, 'error']
    };
    if (notifMap[status]) await createNotification(payment.user._id, ...notifMap[status], payment._id);
    await logAdminAction(req.user._id, `STATUS_${oldStatus}_TO_${status}`, 'Payment', payment._id, `TX: ${payment.transactionId}`, req.ip);
    res.json({ message: 'Estado atualizado', payment });
  } catch (e) { res.status(500).json({ error: 'Erro interno' }); }
});

app.get('/api/admin/services', authenticate, requireAdmin, async (req, res) => {
  try {
    const { page = 1, limit = 20, search, category } = req.query;
    const filter = {};
    if (search) filter.$or = [{ name: { $regex: search, $options: 'i' } }, { description: { $regex: search, $options: 'i' } }];
    if (category && category !== 'all') filter.category = category;
    const total = await Service.countDocuments(filter);
    const services = await Service.find(filter).sort({ priority: -1, popularityScore: -1 }).skip((page-1)*limit).limit(parseInt(limit));
    res.json({ services, total, page: parseInt(page), totalPages: Math.ceil(total/limit) });
  } catch (e) { res.status(500).json({ error: 'Erro interno' }); }
});

app.post('/api/admin/services', authenticate, requireAdmin, async (req, res) => {
  try {
    const data = req.body;
    if (!data.slug) data.slug = data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const existing = await Service.findOne({ slug: data.slug });
    if (existing) data.slug = data.slug + '-' + Date.now().toString(36);
    const service = new Service(data);
    await service.save();
    await logAdminAction(req.user._id, 'SERVICE_CREATED', 'Service', service._id, `Created: ${service.name}`, req.ip);
    res.status(201).json({ message: 'Serviço criado', service });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.put('/api/admin/services/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const service = await Service.findByIdAndUpdate(req.params.id, { ...req.body, updatedAt: new Date() }, { new: true, runValidators: true });
    if (!service) return res.status(404).json({ error: 'Não encontrado' });
    await logAdminAction(req.user._id, 'SERVICE_UPDATED', 'Service', service._id, `Updated: ${service.name}`, req.ip);
    res.json({ message: 'Serviço atualizado', service });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.delete('/api/admin/services/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const service = await Service.findByIdAndDelete(req.params.id);
    if (!service) return res.status(404).json({ error: 'Não encontrado' });
    await logAdminAction(req.user._id, 'SERVICE_DELETED', 'Service', service._id, `Deleted: ${service.name}`, req.ip);
    res.json({ message: 'Serviço eliminado' });
  } catch (e) { res.status(500).json({ error: 'Erro interno' }); }
});

app.put('/api/admin/services/:id/toggle', authenticate, requireAdmin, async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) return res.status(404).json({ error: 'Não encontrado' });
    service.isActive = !service.isActive;
    await service.save();
    res.json({ message: `Serviço ${service.isActive ? 'ativado' : 'desativado'}`, isActive: service.isActive });
  } catch (e) { res.status(500).json({ error: 'Erro interno' }); }
});

app.get('/api/admin/users', authenticate, requireAdmin, async (req, res) => {
  try {
    const { page = 1, limit = 15, search, status } = req.query;
    const filter = { role: 'user' };
    if (search) filter.$or = [{ name: { $regex: search, $options: 'i' } }, { email: { $regex: search, $options: 'i' } }];
    if (status && status !== 'all') filter.status = status;
    const total = await User.countDocuments(filter);
    const users = await User.find(filter).select('-password').sort({ createdAt: -1 }).skip((page-1)*limit).limit(parseInt(limit));
    res.json({ users, total, page: parseInt(page), totalPages: Math.ceil(total/limit) });
  } catch (e) { res.status(500).json({ error: 'Erro interno' }); }
});

app.put('/api/admin/users/:id/toggle', authenticate, requireAdmin, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: 'Não encontrado' });
    if (user.role === 'admin') return res.status(400).json({ error: 'Não pode desativar admin' });
    user.isActive = !user.isActive;
    user.status = user.isActive ? 'active' : 'suspended';
    await user.save();
    res.json({ message: `${user.isActive ? 'Ativado' : 'Desativado'}`, isActive: user.isActive });
  } catch (e) { res.status(500).json({ error: 'Erro interno' }); }
});

app.delete('/api/admin/users/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: 'Utilizador não encontrado' });
    if (user.role === 'admin') return res.status(400).json({ error: 'Não pode remover um admin' });
    await Payment.deleteMany({ user: user._id });
    await Notification.deleteMany({ user: user._id });
    await User.findByIdAndDelete(req.params.id);
    await logAdminAction(req.user._id, 'USER_DELETED', 'User', user._id, `Deleted: ${user.email}`, req.ip);
    res.json({ message: 'Utilizador removido com sucesso' });
  } catch (e) { res.status(500).json({ error: 'Erro interno' }); }
});

app.put('/api/admin/users/:id/moderate', authenticate, requireAdmin, async (req, res) => {
  try {
    const { action, reason } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: 'Não encontrado' });
    if (user.role === 'admin') return res.status(400).json({ error: 'Não pode moderar admins' });
    switch (action) {
      case 'ban': user.status = 'banned'; user.isActive = false; user.bannedAt = new Date(); user.bannedReason = reason || 'Violação dos Termos'; break;
      case 'suspend': user.status = 'suspended'; user.isActive = false; break;
      case 'activate': user.status = 'active'; user.isActive = true; user.bannedAt = undefined; user.bannedReason = undefined; break;
      default: return res.status(400).json({ error: 'Ação inválida' });
    }
    await user.save();
    await logAdminAction(req.user._id, `USER_${action.toUpperCase()}`, 'User', user._id, `${user.email}: ${reason || action}`, req.ip);
    res.json({ message: `Utilizador ${action}`, status: user.status });
  } catch (e) { res.status(500).json({ error: 'Erro interno' }); }
});

app.post('/api/admin/exchange-rate', authenticate, requireAdmin, async (req, res) => {
  try {
    if (req.body.manual) {
      const { mznRate } = req.body;
      await ExchangeRate.findOneAndUpdate(
        { baseCurrency: 'USD' },
        { $set: { [`rates.MZN`]: mznRate, lastUpdated: new Date(), source: 'Manual (Admin)' } },
        { upsert: true }
      );
      return res.json({ message: 'Taxa atualizada manualmente', mznRate });
    }
    await updateExchangeRates();
    const rate = await ExchangeRate.findOne({ baseCurrency: 'USD' });
    res.json({ message: 'Taxas atualizadas', rate });
  } catch (e) { res.status(500).json({ error: 'Erro ao atualizar taxas' }); }
});

app.get('/api/admin/logs', authenticate, requireAdmin, async (req, res) => {
  try {
    const logs = await AdminLog.find().populate('admin','name email').sort({ createdAt: -1 }).limit(100);
    res.json({ logs });
  } catch (e) { res.status(500).json({ error: 'Erro interno' }); }
});

// ============================
// EXPORT FOR VERCEL
// ============================
module.exports = app;
