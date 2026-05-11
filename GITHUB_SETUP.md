# GitHub Setup Instructions

## Step 1: Create Repository on GitHub

1. Go to https://github.com/new
2. Fill in the repository details:
   - **Repository name**: `drm-system` (or your preferred name)
   - **Description**: "DRM System - Digital Resource Management with React and Express"
   - **Visibility**: Choose Public or Private
   - **DO NOT initialize** with README, .gitignore, or license (you already have these locally)
3. Click "Create repository"

## Step 2: Add Remote and Push

After creating the repository, GitHub will show you commands. Replace `<your-username>` with your GitHub username and run:

```bash
cd e:\Users\Chavan\Desktop\drm-local

# Add the remote repository
git remote add origin https://github.com/<your-username>/drm-system.git

# Rename branch to main (optional, if GitHub uses main by default)
git branch -M main

# Push to GitHub
git push -u origin master
```

## Step 3: Set Git User (If Not Already Done)

If this is your first time using git on this computer:

```bash
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"

# Verify
git config --global user.name
git config --global user.email
```

## Step 4: Verify Repository

After pushing:
1. Go to your repository URL: `https://github.com/<your-username>/drm-system`
2. Verify all files are there
3. Check that the README.md displays correctly

## Authentication Note

You may be prompted for authentication. You can use:
- **GitHub Personal Access Token** (Recommended for security)
  1. Go to Settings → Developer settings → Personal access tokens
  2. Generate a token with `repo` scope
  3. Use token as password when prompted

- **SSH Key** (Alternative)
  1. Generate SSH key: `ssh-keygen -t ed25519 -C "your_email@example.com"`
  2. Add to GitHub SSH keys
  3. Use SSH URL: `git@github.com:<your-username>/drm-system.git`

## Future Commits

After the initial setup, to push future changes:

```bash
git add .
git commit -m "Your commit message"
git push
```

## Current Git Status

```
Repository: e:\Users\Chavan\Desktop\drm-local
Status: Local repository initialized ✓
Commit: e74de22 - Initial commit: Full-stack DRM System with React frontend and Express backend
Branch: master
Files: 391 files in initial commit (excluding node_modules and .env files)
```

## Quick Reference

| Command | Purpose |
|---------|---------|
| `git status` | See current changes |
| `git log` | View commit history |
| `git diff` | See changes in files |
| `git branch` | List branches |
| `git pull` | Get latest changes from GitHub |
| `git push` | Push local commits to GitHub |

---

Once you push to GitHub, your project will be available for collaboration, backup, and public sharing!
