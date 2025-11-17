# 🚀 Render Backend Deployment - Quick Setup

## Adım 1: Render'da Web Service Oluştur

1. https://dashboard.render.com → **New** → **Web Service**
2. **Connect Repository**: `sezeryigitt/eventchain`
3. **Name**: `eventchain-backend`
4. **Root Directory**: **`backend`** ← ÇOK ÖNEMLİ!
5. **Environment**: **Node**
6. **Build Command**: `npm install`
7. **Start Command**: `npm start`
8. **Instance Type**: **Free**

## Adım 2: Environment Variables

**Environment** tab'da ekle:

```bash
NODE_ENV=production
PORT=10000

# MongoDB Atlas (önce MongoDB Atlas'ta cluster oluştur)
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/eventchain?retryWrites=true&w=majority

# Blockchain
BLOCKCHAIN_RPC_URL=https://rpc.sepolia.org
PLATFORM_WALLET_ADDRESS=0xYourEthereumWalletAddress

# CORS (Frontend domain'leri)
ALLOWED_ORIGINS=https://www.eventchain.app,https://eventchain.app
```

## Adım 3: MongoDB Atlas Hazırla (Eğer yoksa)

1. https://cloud.mongodb.com → **Free Cluster** oluştur
2. **Database Access** → User oluştur (username/password)
3. **Network Access** → **0.0.0.0/0** ekle (Allow from anywhere)
4. **Connect** → **Connect your application** → Connection string kopyala
5. `<password>` kısmını gerçek şifrenle değiştir
6. Render'a `MONGODB_URI` olarak ekle

## Adım 4: Database Seed (Opsiyonel)

Eğer test verisi eklemek istersen:

```bash
# Local'de connection string'i set et
$env:MONGODB_URI="mongodb+srv://..."

# Seed çalıştır
npm run seed:atlas
```

## Adım 5: Deploy

1. Render **Create Web Service** tıkla
2. 5-10 dakika bekle (build + deploy)
3. Backend URL al: `https://eventchain-backend.onrender.com`
4. Test et: `https://eventchain-backend.onrender.com/api/health`

## Adım 6: Vercel'e Backend URL Ekle

1. Vercel Dashboard → **eventchain** → **Settings** → **Environment Variables**
2. **Add New**:
   ```
   VITE_API_BASE_URL = https://eventchain-backend.onrender.com
   ```
3. **Production, Preview, Development** hepsini seç
4. **Save**
5. **Deployments** → **Redeploy**

## ✅ Test

1. `https://eventchain-backend.onrender.com/api/health` → 200 OK
2. `https://www.eventchain.app` → Events görünmeli!

---

## 🔥 Sorun Giderme

### "Missing script: start"
- Root Directory = `backend` olmalı

### "Cannot connect to MongoDB"
- MONGODB_URI doğru mu?
- Network Access 0.0.0.0/0 var mı?

### "CORS Error"
- ALLOWED_ORIGINS'e frontend domain'i ekle
- Backend redeploy et
