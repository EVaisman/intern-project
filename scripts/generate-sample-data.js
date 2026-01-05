const fs = require('fs');
const path = require('path');

const PRODUCTS = [
  'Laptop', 'Smartphone', 'Tablet', 'Monitor', 'Keyboard',
  'Mouse', 'Headphones', 'Webcam', 'Speaker', 'Charger',
  'USB Cable', 'Hard Drive', 'SSD', 'RAM', 'Graphics Card',
  'Motherboard', 'CPU', 'Power Supply', 'Case', 'Cooling Fan'
];

const CATEGORIES = [
  'Electronics', 'Computers', 'Accessories', 'Gaming',
  'Office', 'Mobile', 'Audio', 'Storage', 'Components'
];

const REGIONS = [
  'North America', 'Europe', 'Asia Pacific', 'Latin America',
  'Middle East', 'Africa'
];

const SALES_REPS = [
  'Alice Johnson', 'Bob Smith', 'Carol Williams', 'David Brown',
  'Emma Davis', 'Frank Miller', 'Grace Wilson', 'Henry Moore',
  'Ivy Taylor', 'Jack Anderson'
];

function randomElement(array) {
  return array[Math.floor(Math.random() * array.length)];
}

function randomDate(start, end) {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

function formatDate(date) {
  return date.toISOString().split('T')[0];
}

function generateRow(id) {
  const date = randomDate(new Date(2023, 0, 1), new Date(2024, 11, 31));
  const product = randomElement(PRODUCTS);
  const category = randomElement(CATEGORIES);
  const region = randomElement(REGIONS);
  const salesRep = randomElement(SALES_REPS);
  const quantity = Math.floor(Math.random() * 50) + 1;
  const unitPrice = Math.floor(Math.random() * 900) + 100;
  const totalPrice = quantity * unitPrice;
  const discount = Math.random() < 0.3 ? Math.floor(Math.random() * 20) : 0;
  const finalPrice = totalPrice * (1 - discount / 100);

  return {
    order_id: `ORD-${String(id).padStart(8, '0')}`,
    date: formatDate(date),
    product,
    category,
    region,
    sales_rep: salesRep,
    quantity,
    unit_price: unitPrice.toFixed(2),
    total_price: totalPrice.toFixed(2),
    discount_percent: discount,
    final_price: finalPrice.toFixed(2),
    customer_id: `CUST-${Math.floor(Math.random() * 10000)}`,
    shipping_days: Math.floor(Math.random() * 14) + 1
  };
}

function generateCSV(numRows, outputPath) {
  return new Promise((resolve, reject) => {
    console.log(`Generating ${numRows.toLocaleString()} rows...`);

    const headers = [
      'order_id', 'date', 'product', 'category', 'region',
      'sales_rep', 'quantity', 'unit_price', 'total_price',
      'discount_percent', 'final_price', 'customer_id', 'shipping_days'
    ];

    const writeStream = fs.createWriteStream(outputPath);
    writeStream.write(headers.join(',') + '\n');

    const chunkSize = 10000;
    for (let i = 0; i < numRows; i += chunkSize) {
      const chunk = [];
      const end = Math.min(i + chunkSize, numRows);

      for (let j = i; j < end; j++) {
        const row = generateRow(j + 1);
        chunk.push(Object.values(row).join(','));
      }

      writeStream.write(chunk.join('\n') + '\n');

      if ((i + chunkSize) % 100000 === 0) {
        console.log(`  Generated ${(i + chunkSize).toLocaleString()} rows...`);
      }
    }

    writeStream.end();
    writeStream.on('finish', () => {
      console.log(`✓ Completed: ${outputPath}`);
      resolve();
    });
    writeStream.on('error', reject);
  });
}

const outputDir = path.join(__dirname, '..', 'public');
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

async function main() {
  console.log('Generating Sales Data CSV Files\n');
  console.log('Dataset: E-commerce sales transactions with product details, regions, and pricing\n');

  const smallRows = 80000;
  const smallFile = path.join(outputDir, 'sample-data-10mb.csv');
  console.log(`Creating 10MB file (~${smallRows.toLocaleString()} rows)...`);
  await generateCSV(smallRows, smallFile);

  const stats = fs.statSync(smallFile);
  console.log(`File size: ${(stats.size / 1024 / 1024).toFixed(2)} MB\n`);

  console.log('To generate the 1GB file, run:');
  console.log('  node scripts/generate-sample-data.js --large\n');

  if (process.argv.includes('--large')) {
    const largeRows = 7000000;
    const largeFile = path.join(outputDir, 'sample-data-1gb.csv');
    console.log(`Creating 1GB file (~${largeRows.toLocaleString()} rows)...`);
    console.log('This may take a few minutes...\n');
    await generateCSV(largeRows, largeFile);

    const largeStats = fs.statSync(largeFile);
    console.log(`File size: ${(largeStats.size / 1024 / 1024 / 1024).toFixed(2)} GB\n`);
  }

  console.log('Done!');
}

main().catch(console.error);
