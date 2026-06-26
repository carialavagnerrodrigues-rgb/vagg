# MEPAY — Deploy no Vercel

## Estrutura do Projeto (Vercel)

```
mepay/
├── api/
│   ├── index.js       ← Servidor Express (serverless function)
│   └── models.js      ← Modelos Mongoose
├── public/
│   ├── index.html     ← Frontend SPA completo
│   └── logo-icon.png  ← Logo da marca
├── seed.js            ← Popula a base de dados
├── vercel.json        ← Configuração Vercel
├── package.json
└── .env.example       ← Variáveis de ambiente (copiar para .env)
```

---

## Deploy no Vercel (Passo a Passo)

### 1. Pré-requisitos
- Conta no [Vercel](https://vercel.com) (gratuito)
- Conta no [MongoDB Atlas](https://mongodb.com/atlas) (gratuito)
- Repositório GitHub com o projeto

### 2. Colocar o projeto no GitHub
```bash
git init
git add .
git commit -m "MEPAY inicial"
git remote add origin https://github.com/SEU_USER/mepay.git
git push -u origin main
```

### 3. Conectar ao Vercel
1. Aceda a [vercel.com](https://vercel.com) e faça login
2. Clique em **"Add New Project"**
3. Importe o repositório GitHub
4. O Vercel detecta automaticamente o `vercel.json`

### 4. Configurar Variáveis de Ambiente no Vercel
No painel do projeto → **Settings → Environment Variables**, adicione:

| Variável | Valor |
|----------|-------|
| `MONGODB_URI` | `mongodb+srv://user:pass@cluster.mongodb.net/mepay` |
| `JWT_SECRET` | Uma string longa e aleatória (mínimo 32 chars) |
| `ADMIN_EMAIL` | `admin@mepay.co.mz` |
| `ADMIN_PASSWORD` | Senha forte para o admin |
| `EXCHANGE_API_KEY` | Chave de [exchangerate-api.com](https://exchangerate-api.com) |
| `EXCHANGE_API_URL` | `https://v6.exchangerate-api.com/v6` |
| `EMOLA_NUMERO` | Número eMola para receber pagamentos |

### 5. Popular a base de dados (primeira vez)
Execute localmente após configurar o `.env`:
```bash
cp .env.example .env
# Edite o .env com as suas credenciais reais
npm install
node seed.js
```

### 6. Deploy
```bash
# Após configurar no painel Vercel, o deploy é automático a cada push
git push origin main
```

O site fica em: **https://mepay-xxx.vercel.app** (ou domínio personalizado)

---

## Diferenças da versão Vercel vs. versão local

| Funcionalidade | Vercel | Local (node server.js) |
|----------------|--------|------------------------|
| Uploads de comprovativos | Base64 no MongoDB | Ficheiros em disco |
| Taxa de câmbio automática | Manual (sem cron) | Cron a cada 30min |
| Domínio | yourapp.vercel.app | localhost:5000 |

> **Nota sobre uploads:** No Vercel, os comprovativos são armazenados como base64 diretamente no MongoDB (sem disco). Para um volume alto de pagamentos, considere integrar Cloudinary ou AWS S3.

---

## Atualizar taxa de câmbio no Vercel

Como não há cron jobs no Vercel Free, atualize manualmente:
1. Entre como admin no site
2. Vá ao painel Admin → separador "Config"
3. Clique em "Atualizar Taxa" ou defina manualmente

---

## Domínio personalizado (ex: mepay.co.mz)

1. No painel Vercel → **Settings → Domains**
2. Adicione `mepay.co.mz`
3. Configure os DNS apontando para Vercel (instruções no painel)
4. SSL automático incluído

---

## Tecnologias

| Componente | Tecnologia |
|------------|------------|
| Frontend | HTML + CSS + Vanilla JS (SPA) |
| Backend | Node.js + Express (Vercel Serverless) |
| Base de Dados | MongoDB Atlas |
| Autenticação | JWT |
| Deploy | Vercel |
| Logos | Google Favicons API + Clearbit |
