# 🚀 Vercel Deployment Guide

Bu doküman EventChain frontend uygulamasını Vercel'e deploy etmek için adım adım talimatlar içerir.

## 📋 Ön Hazırlık

### Gereksinimler
- GitHub hesabı
- Vercel hesabı (GitHub ile bağlı)
- Backend API'nin deploy edilmiş olması (örn: Render, Railway, vb.)
- Ethereum wallet adresi (platform cüzdanı)

---

## 🔧 Vercel Dashboard Ayarları

### 1. Projeyi Oluştur

1. [Vercel Dashboard](https://vercel.com/dashboard)'a git
2. **"Add New Project"** butonuna tıkla
3. GitHub repository'ni seç: `eventchain`
4. **Import** butonuna tıkla

### 2. Build & Development Settings

Vercel proje ayarlarında şunları yapılandır:

| Ayar | Değer |
|------|-------|
| **Framework Preset** | Vite |
| **Root Directory** | `./` (root, değiştirme) |
| **Build Command** | `cd frontend && npm install && npm run build` |
| **Output Directory** | `frontend/dist` |
| **Install Command** | `cd frontend && npm install` |

> **Not**: Root dizinde `vercel.json` dosyası mevcut, bu ayarlar otomatik algılanacaktır.

### 3. Environment Variables

**Settings > Environment Variables** bölümünden aşağıdaki değişkenleri ekle:

#### ✅ Zorunlu Değişkenler

```bash
VITE_API_BASE_URL=https://your-backend-api.onrender.com
```
- Backend API'nizin tam URL'si
- Örnek: `https://eventchain-backend.onrender.com`
- **NOT**: Sonunda `/` olmamalı

```bash
VITE_CONTRACT_ADDRESS=0xYourContractAddress
```
- Ethereum akıllı kontrat adresi (eğer varsa)
- Örnek: `0x5FbDB2315678afecb367f032d93F642f64180aa3`

#### 🔐 Opsiyonel Değişkenler

```bash
# Platform cüzdan adresi (ödeme alacak adres)
VITE_PLATFORM_WALLET=0xYourWalletAddress

# Blockchain network ayarları
VITE_NETWORK_ID=11155111
VITE_NETWORK_NAME=Sepolia
VITE_RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_KEY

# Analytics & Monitoring
VITE_ENABLE_ANALYTICS=true
VITE_GA_TRACKING_ID=G-XXXXXXXXXX
VITE_SENTRY_DSN=https://xxxxx@sentry.io/xxxxx
```

> **⚠️ Önemli**: Tüm environment variables'ları **Production**, **Preview** ve **Development** ortamları için ayarlayın.

### 4. Deploy

1. Tüm ayarları yaptıktan sonra **Deploy** butonuna tıkla
2. Vercel otomatik olarak build işlemini başlatacak
3. Build loglarını takip et: Deployment Details > View Function Logs
4. Deploy başarılı olursa bir URL alacaksınız: `https://your-project.vercel.app`

---

## 🔍 Troubleshooting

### ❌ Build Hatası: "Cannot find module"

**Sebep**: Dependencies eksik veya yanlış yüklenmiş

**Çözüm**:
```bash
# Vercel Dashboard > Settings > General
# Node.js Version: 20.x (veya üzeri)
```

Eğer hala sorun varsa:
1. `package-lock.json` dosyasını sil
2. Yeniden commit & push yap

### ❌ "404 Not Found" Hatası (Route değiştirirken)

**Sebep**: SPA routing yapılandırması eksik

**Çözüm**: `vercel.json` dosyasında `rewrites` bölümü mevcut olmalı:
```json
{
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

### ❌ API Bağlantı Hatası (CORS)

**Sebep**: Backend CORS ayarları

**Çözüm**: Backend'de Vercel domain'ini CORS whitelist'e ekle:
```javascript
// Backend CORS config
const allowedOrigins = [
  'http://localhost:5173',
  'https://your-project.vercel.app'
];
```

### ❌ Environment Variables Yüklenmiyor

**Sebep**: Vite environment variables `VITE_` prefix'i ile başlamalı

**Çözüm**:
1. Tüm değişkenlerin `VITE_` ile başladığından emin ol
2. Vercel Dashboard'da değişkenleri tekrar kontrol et
3. Yeni deployment başlat (Deployments > ... > Redeploy)

### ⚠️ Build Başarılı Ama Sayfa Boş

**Sebep**: JavaScript hatası veya yanlış environment variables

**Çözüm**:
1. Browser console'u kontrol et (F12)
2. `VITE_API_BASE_URL` değişkeninin doğru olduğundan emin ol
3. Network tab'da API isteklerini kontrol et

---

## 🔄 Otomatik Deployment

### Git Push ile Otomatik Deploy

Her `git push origin main` komutu sonrası Vercel otomatik olarak:
1. Yeni bir preview deployment oluşturur
2. Build işlemini başlatır
3. Başarılı olursa production'a promote eder

### Preview Deployments

Her Pull Request için otomatik preview URL oluşturulur:
- PR'daki her commit için ayrı preview
- Production'dan bağımsız test ortamı
- PR merge edilince otomatik production'a geçer

---

## 🎯 Production Checklist

Deploy etmeden önce kontrol listesi:

- [ ] Backend API production'da çalışıyor
- [ ] Tüm environment variables Vercel'e eklendi
- [ ] Backend CORS'a Vercel domain eklendi
- [ ] MetaMask ile test edildi
- [ ] Tüm sayfalar düzgün yükleniyor
- [ ] API istekleri başarılı
- [ ] Responsive tasarım kontrol edildi
- [ ] Browser console'da hata yok

---

## 📚 Daha Fazla Bilgi

- [Vercel Docs - Deploying Vite](https://vercel.com/docs/frameworks/vite)
- [Vite Environment Variables](https://vitejs.dev/guide/env-and-mode.html)
- [Vercel CLI Documentation](https://vercel.com/docs/cli)

---

## 🆘 Destek

Sorun yaşarsanız:

1. **Build Logs**: Vercel Dashboard > Deployments > [your-deployment] > View Function Logs
2. **Runtime Logs**: Vercel Dashboard > [your-project] > Logs
3. **GitHub Issues**: [Proje Issues](https://github.com/sezeryigitt/eventchain/issues)

---

## 🔐 Güvenlik Notları

⚠️ **ASLA şunları public repository'ye commit etmeyin:**
- `.env` dosyaları
- Private keys
- API secrets
- Wallet private keys

✅ **Her zaman:**
- Environment variables'ı Vercel Dashboard'dan ekleyin
- Secrets'ları güvenli bir şekilde saklayın
- Production ve development için ayrı API keys kullanın
