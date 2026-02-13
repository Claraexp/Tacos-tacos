# Deploying Memory Archive to GitHub Pages

## 🚀 Deployment Options

### Option 1: Automatic Deployment (Recommended)

Uses GitHub Actions to automatically deploy when you push to the `main` branch.

#### Steps:

1. **Initialize Git Repository**
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Memory Archive"
   ```

2. **Create GitHub Repository**
   - Go to [GitHub](https://github.com/new)
   - Create a new repository named `Tacos-tacos` (or any name you prefer)
   - **DO NOT** initialize with README, .gitignore, or license

3. **Add Supabase Secrets to GitHub**
   - Go to your GitHub repository
   - Click **Settings** → **Secrets and variables** → **Actions**
   - Click **New repository secret**
   - Add these two secrets:
     - Name: `VITE_SUPABASE_URL`, Value: Your Supabase URL
     - Name: `VITE_SUPABASE_ANON_KEY`, Value: Your Supabase anon key

4. **Push to GitHub**
   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/Tacos-tacos.git
   git branch -M main
   git push -u origin main
   ```

5. **Enable GitHub Pages**
   - Go to repository **Settings** → **Pages**
   - Under **Source**, select **GitHub Actions**
   - The deployment will start automatically!

6. **Access Your Site**
   - After deployment completes (check the Actions tab)
   - Your site will be at: `https://YOUR_USERNAME.github.io/Tacos-tacos/`

---

### Option 2: Manual Deployment

Deploy manually using the provided script.

#### Steps:

1. **Initialize Git** (if not already done)
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Memory Archive"
   ```

2. **Create and Link GitHub Repository**
   ```bash
   # Create repo on GitHub first, then:
   git remote add origin https://github.com/YOUR_USERNAME/Tacos-tacos.git
   git branch -M main
   git push -u origin main
   ```

3. **Run Deployment Script**
   ```bash
   ./deploy.sh
   ```

4. **Enable GitHub Pages**
   - Go to repository **Settings** → **Pages**
   - Under **Source**, select branch: `gh-pages`
   - Click **Save**

5. **Access Your Site**
   - Your site will be at: `https://YOUR_USERNAME.github.io/Tacos-tacos/`

---

## ⚙️ Important Configuration Notes

### Update Base Path

If your repository name is **NOT** `Tacos-tacos`, update `vite.config.ts`:

```typescript
base: process.env.GITHUB_PAGES === 'true' ? '/YOUR-REPO-NAME/' : '/',
```

### Environment Variables

**For Automatic Deployment:**
- Add Supabase credentials as GitHub Secrets (see Option 1, step 3)

**For Manual Deployment:**
- The build will use the credentials from your local `.env` file
- Make sure `.env` is in `.gitignore` (it already is)

### Build Command

The build command for GitHub Pages:
```bash
GITHUB_PAGES=true npm run build
```

This sets the correct base path for the deployment.

---

## 🔧 Troubleshooting

### Site Shows 404
- Check that the base path in `vite.config.ts` matches your repository name
- Ensure GitHub Pages is enabled and pointing to the correct source

### Assets Not Loading
- Verify the base path configuration
- Check browser console for 404 errors
- Ensure all paths are relative

### Supabase Not Working
- Verify GitHub Secrets are set correctly (for automatic deployment)
- Check that secrets match your Supabase project credentials
- Make sure the Supabase project is active and accessible

### Build Fails
- Check the Actions tab for error details
- Ensure all dependencies are in `package.json`
- Verify Node.js version compatibility

---

## 📝 Quick Reference

### Automatic Deployment Workflow
```
Push to main → GitHub Actions → Build → Deploy to Pages
```

### Manual Deployment Workflow
```
./deploy.sh → Build → Push to gh-pages → Deploy to Pages
```

### After Each Update
```bash
git add .
git commit -m "Your update message"
git push
```

The site will automatically rebuild and deploy (if using Option 1).

---

## 🌐 Custom Domain (Optional)

To use a custom domain:

1. Add a `CNAME` file to the `public` folder:
   ```
   yourdomain.com
   ```

2. Configure DNS settings:
   - Add a CNAME record pointing to `YOUR_USERNAME.github.io`

3. Enable custom domain in GitHub Pages settings

---

## 🔒 Security Notes

- **Never commit `.env` files** to git (already in `.gitignore`)
- Use **GitHub Secrets** for sensitive data in CI/CD
- Supabase **anon key** is safe to expose (it's public by design)
- Use Supabase **Row Level Security** to protect data

---

## ✅ Checklist

Before deploying:
- [ ] Supabase project created and configured
- [ ] Database migration run
- [ ] Storage bucket created
- [ ] `.env` file updated with credentials
- [ ] Git repository initialized
- [ ] GitHub repository created
- [ ] GitHub Secrets added (for automatic deployment)
- [ ] Base path updated in `vite.config.ts` (if repo name changed)

Ready to deploy! 🚀
