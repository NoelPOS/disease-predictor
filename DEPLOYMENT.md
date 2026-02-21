# Deploying to GitHub Pages

The Machine Learning web app has been built and is ready to be hosted entirely for free on GitHub! Because we used ONNX and Javascript, no backend Python server is required.

## Step 1: Push your code to GitHub
If you haven't already, push your `DM` or `project` folder to a new repository on GitHub:
1. Go to GitHub.com and create a new repository (e.g., `disease-predictor`).
2. Open your terminal in VS Code and run:
   ```bash
   git init
   git add .
   git commit -m "Initial commit with ML models and Web UI"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/disease-predictor.git
   git push -u origin main
   ```

## Step 2: Use the `dist` folder
When we ran `npm run build`, Vite took all our Javascript, CSS, and ONNX models and compressed them into the `web/dist` folder. **This `dist` folder contains the final website.**

## Step 3: Set up GitHub Pages
There are two ways to deploy this `dist` folder to GitHub Pages:

### Method A: The Easy Way (GitHub Actions)
1. Go to your repository on GitHub.
2. Click **Settings** > **Pages** (on the left sidebar).
3. Under "Source", select **GitHub Actions**.
4. GitHub will suggest a "Static HTML" workflow. Click **Configure**.
5. Edit the workflow file so that it uploads the `web/dist` path instead of the root directory.

### Method B: The Manual Way
1. In your terminal, navigate to the `web/dist` folder:
   ```bash
   cd web/dist
   ```
2. Initialize a new git repository *just* inside this `dist` folder:
   ```bash
   git init
   git add .
   git commit -m "Deploying to gh-pages"
   ```
3. Force push this `dist` folder to a special branch called `gh-pages` on your main repository:
   ```bash
   git push -f https://github.com/YOUR_USERNAME/disease-predictor.git master:gh-pages
   ```
4. Go to your repository **Settings** > **Pages** on GitHub.
5. Under "Source", select **Deploy from a branch**.
6. Under "Branch", select **gh-pages** and click Save.

Your website will be live at `https://YOUR_USERNAME.github.io/disease-predictor/` in about 2 minutes!
