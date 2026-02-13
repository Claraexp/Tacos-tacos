#!/bin/bash

# Manual deployment script for GitHub Pages
# This builds and deploys to the gh-pages branch

echo "🚀 Building Memory Archive for GitHub Pages..."

# Build the project
GITHUB_PAGES=true npm run build

# Check if build was successful
if [ $? -ne 0 ]; then
  echo "❌ Build failed"
  exit 1
fi

echo "✅ Build successful"

# Check if gh-pages branch exists
if git show-ref --verify --quiet refs/heads/gh-pages; then
  echo "📦 Deploying to gh-pages branch..."
else
  echo "📦 Creating gh-pages branch..."
  git checkout --orphan gh-pages
  git rm -rf .
  git checkout main
fi

# Deploy to gh-pages using subtree
git subtree push --prefix dist origin gh-pages

echo "✨ Deployment complete!"
echo "🌐 Your site will be available at: https://YOUR_USERNAME.github.io/Tacos-tacos/"
