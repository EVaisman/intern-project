# CSV SQL Analyzer

A fully functional web application that allows users to upload CSV files (up to 1GB), execute SQL queries, and visualize data with interactive charts and statistics.

## Features

- **CSV Upload**: Drag-and-drop or browse to upload CSV files up to 1GB
- **Streaming Parser**: Efficiently processes large files with progress tracking
- **SQL Query Engine**: Execute arbitrary SQL queries using SQL.js (SQLite in WebAssembly)
- **Results Display**: View query results in a clean, exportable table format
- **Summary Statistics**: Automatic statistical analysis with min, max, average, median, and distributions
- **Data Visualization**: Interactive charts showing data distributions (histograms, bar charts, pie charts)
- **End-to-End Testing**: Built-in test button to verify all functionality

## Tech Stack

- **Next.js 14** - React framework with App Router
- **TypeScript** - Type safety
- **SQL.js** - SQLite compiled to WebAssembly for client-side SQL execution
- **Papa Parse** - Fast CSV parser with streaming support
- **Recharts** - Data visualization library
- **Tailwind CSS** - Styling
- **Lucide React** - Icons

## Getting Started

### Installation

```bash
npm install
```

### Generate Sample Data

Generate the 10MB sample file:
```bash
node scripts/generate-sample-data.js
```

Generate both 10MB and 1GB sample files:
```bash
node scripts/generate-sample-data.js --large
```

The sample dataset contains e-commerce sales transactions with:
- Order IDs and dates
- Product names and categories
- Regional sales data
- Sales representatives
- Pricing information with discounts
- Customer IDs and shipping details

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build

```bash
npm run build
```

### Production

```bash
npm start
```

## Deployment to Vercel

### Option 1: Deploy via Vercel CLI

```bash
npm install -g vercel
vercel
```

### Option 2: Deploy via GitHub

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Import your repository
4. Vercel will auto-detect Next.js and deploy

### Important Notes for Deployment

- The app uses WebAssembly (SQL.js), which requires specific CORS headers configured in `vercel.json`
- Large files are processed client-side to avoid serverless function limits
- The SQL.js WASM file is loaded from CDN for optimal performance

## Usage

1. **Upload CSV**: Click or drag-and-drop a CSV file (max 1GB)
2. **Wait for Processing**: Progress bar shows parsing status
3. **Run SQL Query**: Enter any SQL query (table name is `tablename`)
4. **View Results**: See tabular results, statistics, and visualizations
5. **Export**: Download query results as CSV

### Example Queries

```sql
-- View first 100 rows
SELECT * FROM tablename LIMIT 100

-- Count total records
SELECT COUNT(*) as total FROM tablename

-- Aggregate by category
SELECT category, SUM(final_price) as total_sales
FROM tablename
GROUP BY category
ORDER BY total_sales DESC

-- Filter by date range
SELECT * FROM tablename
WHERE date BETWEEN '2024-01-01' AND '2024-12-31'
```

## Performance Considerations

- **Streaming**: CSV files are parsed in chunks to handle large files without memory issues
- **Batching**: Database inserts are batched (1000 rows at a time) for optimal performance
- **Web Workers**: Papa Parse uses web workers for non-blocking parsing
- **Client-Side Processing**: All SQL execution happens in the browser (no server limits)

## Architecture

```
/app
  page.tsx              # Main application page
  layout.tsx            # Root layout with metadata
  globals.css           # Global styles

/components
  CSVUpload.tsx         # File upload with drag-and-drop
  SQLQuery.tsx          # SQL query editor and executor
  Results.tsx           # Tabular results display
  Statistics.tsx        # Statistical analysis
  Visualization.tsx     # Charts and graphs

/lib
  csvParser.ts          # CSV parsing logic with Papa Parse
  sqlEngine.ts          # SQL.js database management

/scripts
  generate-sample-data.js  # Dataset generator

/public
  sample-data-10mb.csv     # 10MB test file
  sample-data-1gb.csv      # 1GB test file (not in git)
```

## Browser Requirements

- Modern browsers with WebAssembly support (Chrome, Firefox, Safari, Edge)
- Sufficient memory for large file processing (recommended 4GB+ RAM)

## License

MIT
