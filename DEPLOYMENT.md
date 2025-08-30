# 🚀 Deployment Guide

## 📋 Vercel Deployment

### Prerequisites
- GitHub account
- Vercel account (https://vercel.com)
- Node.js 18+ installed locally

### 🔧 Quick Deploy

1. **Connect GitHub Repository**
   - Go to [Vercel Dashboard](https://vercel.com/dashboard)
   - Click "Add New Project"
   - Import from GitHub: `PTCuong-1102/Web_Portfolio_NextJS_NewVersion`

2. **Configure Build Settings**
   - Framework Preset: **Next.js**
   - Build Command: `npm run build`
   - Output Directory: `.next` (auto-detected)
   - Install Command: `npm install`

3. **Environment Variables** (Optional)
   ```
   NODE_ENV=production
   NEXT_PUBLIC_SITE_URL=https://your-domain.vercel.app
   ```

4. **Deploy**
   - Click "Deploy"
   - Wait for build to complete (~2-3 minutes)

### 🌐 Custom Domain

1. Go to Project Settings > Domains
2. Add your custom domain
3. Configure DNS records as instructed by Vercel

### 📊 Performance Monitoring

The app includes built-in performance monitoring:
- Web Vitals tracking
- Real-time metrics dashboard at `/performance`
- Automatic error reporting

### 🔄 Auto-Deployment

Every push to `master` branch will trigger automatic deployment.

## 📋 Manual Deployment

### Using Vercel CLI

1. **Install Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **Login to Vercel**
   ```bash
   vercel login
   ```

3. **Deploy**
   ```bash
   vercel --prod
   ```

### Build Process

The app uses:
- **Build**: `npm run build`
- **Start**: `npm start` (production)
- **Dev**: `npm run dev` (development)

### 🗂️ File Structure for Deployment

```
├── public/                 # Static assets
│   ├── data/              # CSV data and images  
│   └── robots.txt         # SEO robots file
├── src/
│   ├── app/               # Next.js app directory
│   ├── components/        # React components
│   ├── lib/               # Utility functions
│   └── data/              # CSV content files
├── vercel.json            # Vercel configuration
└── .vercel/               # Vercel project settings
```

## 🛠️ Production Optimizations

### Built-in Features:
- ✅ Server-side caching
- ✅ Image optimization
- ✅ Code splitting
- ✅ Compression (gzip/brotli)
- ✅ Security headers
- ✅ Performance monitoring
- ✅ Error boundaries
- ✅ SEO optimization

### Performance Tips:
1. Images are automatically optimized by Next.js
2. CSV data is cached server-side
3. Static assets served with long cache headers
4. Bundle size optimized with tree shaking

## 🔧 Troubleshooting

### Common Issues:

1. **Build Failures**
   - Check Node.js version (requires 18+)
   - Clear cache: `npm ci`
   - Check TypeScript errors: `npm run type-check`

2. **CSV Data Not Loading**
   - Ensure CSV files are in `src/data/content/`
   - Check file permissions
   - Verify CSV format and encoding (UTF-8)

3. **Images Not Displaying**
   - Check image paths in CSV files
   - Ensure images are in `public/data/images/`
   - Verify file extensions are lowercase

4. **Performance Issues**
   - Monitor Web Vitals in `/performance`
   - Check browser DevTools > Performance tab
   - Review Vercel Analytics dashboard

### Debug Mode:
```bash
# Enable debug logging
DEBUG=* npm run dev
```

## 📈 Post-Deployment

### Monitoring:
- Vercel Analytics: Built-in performance metrics
- Performance Dashboard: `/performance` route
- Error Monitoring: Real-time error tracking

### SEO:
- Sitemap: `/sitemap.xml`
- Robots: `/robots.txt`
- Meta tags: Automatically generated

### Updates:
- CSV content: Update files in `src/data/content/`
- Images: Add to `public/data/images/`
- Push changes to trigger auto-deployment

---

🎉 **Your portfolio is now live and ready to showcase your work!**
