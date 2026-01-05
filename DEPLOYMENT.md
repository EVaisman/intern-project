# Deployment Guide

## Quick Start - Deploy to Vercel

### Option 1: Deploy via GitHub

1. **Push your code to GitHub:**
   ```bash
   git init
   git add .
   git commit -m "Initial commit: CSV SQL Analyzer"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
   git push -u origin main
   ```

2. **Deploy to Vercel:**
   - Go to [vercel.com](https://vercel.com)
   - Click "Add New Project"
   - Import your GitHub repository
   - Vercel will automatically detect Next.js and configure the build
   - Click "Deploy"
   - Your app will be live at `https://your-project-name.vercel.app`

### Option 2: Deploy via Vercel CLI

1. **Install Vercel CLI:**
   ```bash
   npm install -g vercel
   ```

2. **Login to Vercel:**
   ```bash
   vercel login
   ```

3. **Deploy:**
   ```bash
   vercel
   ```
   Follow the prompts - Vercel will automatically detect your Next.js project.

4. **Deploy to Production:**
   ```bash
   vercel --prod
   ```

## Generating Test Files

### 10MB Test File (Already Generated)
The 10MB file has already been created at `public/sample-data-10mb.csv`

### 1GB Test File
To generate the 1GB test file:
```bash
node scripts/generate-sample-data.js --large
```

This will create `public/sample-data-1gb.csv` (approximately 1GB with 7 million rows).

**Note:** The 1GB file is excluded from git via `.gitignore`. You'll need to host it separately for testing.

### Hosting Large Files
For the 1GB file, consider:
1. **Google Drive** - Upload and share with a public link
2. **Dropbox** - Upload and generate a public share link
3. **S3** - Upload to AWS S3 bucket
4. **WeTransfer** - Temporary file sharing

## Environment Configuration

No environment variables are needed! The app runs entirely client-side.

## Post-Deployment Checklist

- [ ] Visit your deployed URL
- [ ] Test CSV upload with the 10MB file
- [ ] Run a few SQL queries
- [ ] Verify visualizations render correctly
- [ ] Test the "Run End-to-End Test" button
- [ ] Share the 10MB and 1GB CSV files with reviewers

## Architecture Notes

### Why This Works on Vercel

- **Client-Side Processing**: All CSV parsing and SQL execution happens in the browser
- **No Server Functions**: No API routes or serverless functions needed
- **Static Assets**: CSV files are served as static assets
- **WebAssembly**: SQL.js runs entirely in the browser via WASM
- **Streaming**: Papa Parse handles large files efficiently with web workers

### Performance Optimizations

- **Chunked Parsing**: CSV files parsed in chunks to avoid memory issues
- **Batch Inserts**: 1000 rows inserted at a time into SQLite
- **Web Workers**: Papa Parse uses workers for non-blocking parsing
- **WASM**: SQL.js uses WebAssembly for fast SQL execution
- **CORS Headers**: Configured in `vercel.json` for WASM loading

## Troubleshooting

### Build Fails
- Ensure all dependencies are installed: `npm install`
- Check TypeScript errors: `npm run build`
- Verify Node.js version is 18+

### CSV Upload Not Working
- Check browser console for errors
- Ensure file is a valid CSV
- Try with a smaller file first

### SQL Queries Fail
- Verify CSV was fully loaded (check for success message)
- Ensure query syntax is valid SQLite
- Table name must be `tablename`

### Visualizations Not Showing
- Check that query returned data
- Verify data contains numeric columns for histograms
- Check browser console for chart errors

## Sample Queries for Demo

```sql
-- Top 10 products by revenue
SELECT product, SUM(final_price) as total_revenue
FROM tablename
GROUP BY product
ORDER BY total_revenue DESC
LIMIT 10;

-- Sales by region
SELECT region, COUNT(*) as orders, SUM(final_price) as revenue
FROM tablename
GROUP BY region
ORDER BY revenue DESC;

-- Monthly sales trend
SELECT substr(date, 1, 7) as month, SUM(final_price) as revenue
FROM tablename
GROUP BY month
ORDER BY month;

-- Average discount by category
SELECT category, AVG(discount_percent) as avg_discount
FROM tablename
GROUP BY category
ORDER BY avg_discount DESC;
```

## Video Presentation Tips

For your 1-2 minute Loom video:

1. **Why This Dataset? (15s)**
   - E-commerce sales data is universally relatable
   - Contains mix of categorical and numerical data
   - Shows realistic business analytics use case

2. **What You Built (30s)**
   - Full-stack CSV analyzer with SQL querying
   - Handles files up to 1GB with streaming
   - Interactive visualizations and statistics
   - Client-side processing for infinite scalability

3. **Technical Highlights (30s)**
   - Next.js + TypeScript for type safety
   - SQL.js WASM for SQL execution in browser
   - Papa Parse for efficient CSV streaming
   - Smart memory management with chunking
   - Recharts for data visualization

4. **Demo (15s)**
   - Quick walkthrough showing upload → query → results → visualizations

## Support

For issues or questions about deployment, check:
- [Next.js Documentation](https://nextjs.org/docs)
- [Vercel Documentation](https://vercel.com/docs)
- [Project README](./README.md)
