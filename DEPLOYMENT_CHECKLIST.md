# EventChain Deployment Checklist

## 🚀 Vercel (Frontend) Environment Variables

Vercel dashboard'da **Settings > Environment Variables** bölümüne gidin ve şunları ekleyin:

```
VITE_API_BASE_URL=https://YOUR-BACKEND-NAME.onrender.com
VITE_CONTRACT_ADDRESS=0xA8acd8bc5E37D8411030E23719BD70dDA3eA2d5f
VITE_CHAIN_ID=11155111
VITE_NETWORK_NAME=Sepolia
VITE_RPC_URL=https://rpc.sepolia.org
```

⚠️ **ÖNEMLİ**: `VITE_API_BASE_URL` backend Render URL'nizi olmalı (örn: `https://eventchain-backend.onrender.com`)

## 🔧 Render (Backend) Environment Variables

Render dashboard'da **Environment** bölümüne gidin ve şunları ekleyin:

```
NODE_ENV=production
PORT=4001
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/eventchain
BLOCKCHAIN_RPC_URL=https://rpc.sepolia.org
CONTRACT_ADDRESS=0xA8acd8bc5E37D8411030E23719BD70dDA3eA2d5f
PLATFORM_WALLET_ADDRESS=<YOUR_WALLET_ADDRESS>
ALLOWED_ORIGINS=https://YOUR-FRONTEND.vercel.app,https://eventchain.vercel.app
```

### MongoDB Atlas Setup

1. [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) hesabı oluşturun
2. **Free Tier** cluster oluşturun
3. **Database Access** > **Add New Database User**
   - Username/Password oluşturun
   - Read/Write permissions verin
4. **Network Access** > **Add IP Address**
   - `0.0.0.0/0` ekleyin (tüm IP'lere izin)
5. **Clusters** > **Connect** > **Connect your application**
   - Connection string'i kopyalayın
   - `<password>` kısmını gerçek şifrenizle değiştirin
   - `MONGODB_URI` olarak Render'a ekleyin

## 🔍 Deployment Sonrası Kontrol

### Backend (Render) Loglarını Kontrol Edin:

```bash
# Render dashboard > Logs bölümünde şunları arayın:
✅ MongoDB connected successfully
✅ Server running on port 4001
```

Hata varsa:
- `❌ MONGODB_URI environment variable is required` → MongoDB URI'yi ekleyin
- `⚠️ Connection failed` → MongoDB Atlas IP whitelist'i kontrol edin
- `CORS error` → ALLOWED_ORIGINS'i doğru ayarlayın

### Frontend (Vercel) Kontrol:

1. Browser console'u açın (F12)
2. Network tab'ına gidin
3. Şunları kontrol edin:
   - API istekleri doğru URL'e gidiyor mu? (`https://YOUR-BACKEND.onrender.com/api/...`)
   - CORS hatası var mı?
   - 503 Service Unavailable hatası alıyorsanız → Backend uyanıyor (15-30 saniye bekleyin)

## 🔄 Değişikliklerden Sonra

1. **Frontend değişiklikleri**: 
   - Git push yapın → Vercel otomatik deploy eder
   - Environment variable değişirse: Vercel'de redeploy edin

2. **Backend değişiklikleri**: 
   - Git push yapın → Render otomatik deploy eder
   - Environment variable değişirse: Render'da manual deploy edin

## 🐛 Sık Karşılaşılan Sorunlar

### "Veriler gelmiyor"
- ✅ Vercel'de `VITE_API_BASE_URL` doğru mu?
- ✅ Render'da `MONGODB_URI` eklenmiş mi?
- ✅ Render'da `ALLOWED_ORIGINS` Vercel URL'nizi içeriyor mu?
- ✅ MongoDB Atlas IP whitelist'i `0.0.0.0/0` içeriyor mu?

### "CORS Error"
- Render'da `ALLOWED_ORIGINS` environment variable'ına Vercel URL'nizi ekleyin:
  ```
  ALLOWED_ORIGINS=https://your-app.vercel.app
  ```

### "Backend çok yavaş"
- Render free tier ilk istekte uyanır (cold start ~15-30 saniye)
- Frontend otomatik retry yapıyor, bekleyin
- Production için paid plan düşünün

### "Database bağlantı hatası"
- MongoDB Atlas Network Access'te `0.0.0.0/0` var mı?
- Connection string'de şifre doğru mu?
- Database user'ın read/write izni var mı?

## 📝 Notlar

- Free tier'da Render backend 15 dakika inaktiviteden sonra uyur
- İlk istek 15-30 saniye sürebilir (cold start)
- Vercel otomatik deploy yapar her push'da
- Environment variable değişikliklerinden sonra redeploy edin
