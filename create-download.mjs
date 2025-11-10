import fs from 'fs';
import archiver from 'archiver';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('Creating downloadable ZIP file...');

// Create a file to stream archive data to
const output = fs.createWriteStream(path.join(__dirname, 'psychological-assessment-app.zip'));
const archive = archiver('zip', {
  zlib: { level: 9 } // Maximum compression
});

// Listen for all archive data to be written
output.on('close', function() {
  console.log('\n✅ SUCCESS! ZIP file created!');
  console.log(`📦 File: psychological-assessment-app.zip`);
  console.log(`📊 Size: ${(archive.pointer() / 1024 / 1024).toFixed(2)} MB`);
  console.log('\n📥 Download Instructions:');
  console.log('1. Look in your Replit file tree on the left');
  console.log('2. Find the file: psychological-assessment-app.zip');
  console.log('3. Right-click on it');
  console.log('4. Select "Download"');
  console.log('\n🎉 Your complete app will be downloaded to your computer!');
});

// Handle errors
archive.on('error', function(err) {
  throw err;
});

// Pipe archive data to the file
archive.pipe(output);

// Files and folders to exclude
const excludePatterns = [
  'node_modules',
  '.git',
  '.replit',
  'replit.nix',
  '.config',
  '.upm',
  '.cache',
  'psychological-assessment-app.zip',
  'create-download.js',
  'create-download.mjs',
  '.env.local',
  '.env.production',
  'dist',
  'build',
  '/tmp/'
];

// Function to check if path should be excluded
function shouldExclude(filePath) {
  return excludePatterns.some(pattern => filePath.includes(pattern));
}

// Add all project files except excluded ones
function addDirectory(dirPath, zipPath = '') {
  const items = fs.readdirSync(dirPath);
  
  items.forEach(item => {
    const fullPath = path.join(dirPath, item);
    const relativePath = path.join(zipPath, item);
    
    if (shouldExclude(fullPath)) {
      console.log(`⏭️  Skipping: ${relativePath}`);
      return;
    }
    
    try {
      const stat = fs.statSync(fullPath);
      
      if (stat.isDirectory()) {
        addDirectory(fullPath, relativePath);
      } else {
        console.log(`➕ Adding: ${relativePath}`);
        archive.file(fullPath, { name: relativePath });
      }
    } catch (err) {
      console.log(`⚠️  Error accessing: ${relativePath}`);
    }
  });
}

// Start adding files from current directory
console.log('\n📁 Adding project files...\n');
addDirectory(__dirname);

// Create a README for running the app locally
const readmeContent = `# Psychological Assessment Web Application

## How to Run This App on Your Computer

### Prerequisites
1. Install Node.js (version 18 or newer) from: https://nodejs.org

### Installation Steps

1. **Extract this ZIP file** to a folder on your computer

2. **Open Terminal/Command Prompt** in that folder

3. **Install dependencies:**
   \`\`\`bash
   npm install
   \`\`\`

4. **Set up environment variable:**
   Create a file named \`.env\` in the project root with:
   \`\`\`
   SESSION_SECRET=your-random-secret-key-here
   \`\`\`
   (Replace with any random text of your choice)

5. **Start the application:**
   \`\`\`bash
   npm run dev
   \`\`\`

6. **Open your browser** and go to:
   \`\`\`
   http://localhost:5000
   \`\`\`

## Important Notes

- **Data Storage**: This app uses in-memory storage. All data (test submissions, admin content) will be lost when you stop the server.
- **For Production**: If you need permanent data storage, you'll need to set up a PostgreSQL database.

## Features

- Rorschach Ink Blot Test (10 images)
- Thematic Apperception Test (TAT) - select 3 of 9 images
- Dream Report (25 questions)
- Yes/No Saying Tendency Test (20 questions with ROC analysis)
- Memory Enhancement Test (6 difficulty levels)
- Cognitive Dissonance Test
- Admin Dashboard for content management

## Technology Stack

- Frontend: React + TypeScript + Vite + Tailwind CSS
- Backend: Express.js + TypeScript
- UI Components: Shadcn UI
- Storage: In-memory (MemStorage)

## Color Scheme
- Pink/Beige/Green aesthetic
- Poppins and Hind fonts
- Om symbol decorative elements

---
Created with Replit Agent
`;

archive.append(readmeContent, { name: 'README-LOCAL-SETUP.md' });

// Finalize the archive
archive.finalize();
