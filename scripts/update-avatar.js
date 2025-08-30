#!/usr/bin/env node

/**
 * Script để cập nhật ảnh đại diện cho trang Home
 * Sử dụng: node scripts/update-avatar.js <tên-file-ảnh>
 * 
 * Ví dụ: node scripts/update-avatar.js new-avatar.jpg
 */

const fs = require('fs');
const path = require('path');

const CSV_FILE_PATH = path.join(__dirname, '../src/data/content/home.csv');
const IMAGES_DIR = path.join(__dirname, '../public/data/images');

function updateAvatar(newImageName) {
  try {
    // Kiểm tra file ảnh có tồn tại không
    const imagePath = path.join(IMAGES_DIR, newImageName);
    if (!fs.existsSync(imagePath)) {
      console.warn(`⚠️  Warning: Image file ${newImageName} not found in ${IMAGES_DIR}`);
      console.log('📝 Make sure to copy your image to the images directory.');
    }

    // Đọc file CSV
    const csvContent = fs.readFileSync(CSV_FILE_PATH, 'utf8');
    const lines = csvContent.trim().split('\n');
    
    if (lines.length < 2) {
      throw new Error('CSV file không có đủ dữ liệu');
    }

    // Parse header và data
    const header = lines[0];
    const dataLine = lines[1];
    
    // Tách các cột (xử lý quoted fields)
    const columns = parseCSVLine(dataLine);
    
    if (columns.length < 4) {
      throw new Error('Dữ liệu CSV không đúng format');
    }

    // Cập nhật tên ảnh (cột thứ 4 - avatar_image)
    columns[3] = newImageName;
    
    // Tạo lại dòng data
    const newDataLine = columns.map(col => `"${col.replace(/"/g, '""')}"`).join(',');
    
    // Ghi lại file CSV
    const newCSVContent = header + '\n' + newDataLine + '\n';
    fs.writeFileSync(CSV_FILE_PATH, newCSVContent, 'utf8');
    
    console.log('✅ Đã cập nhật ảnh đại diện thành công!');
    console.log(`📸 Ảnh mới: ${newImageName}`);
    console.log('🔄 Khởi động lại server để thấy thay đổi.');
    
  } catch (error) {
    console.error('❌ Lỗi khi cập nhật ảnh đại diện:', error.message);
    process.exit(1);
  }
}

function parseCSVLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;
  
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        // Escaped quote
        current += '"';
        i++; // Skip next quote
      } else {
        // Toggle quote state
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      // End of field
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  
  // Add the last field
  result.push(current);
  
  return result;
}

// Sử dụng script
const newImageName = process.argv[2];

if (!newImageName) {
  console.log('📖 Cách sử dụng: node scripts/update-avatar.js <tên-file-ảnh>');
  console.log('📖 Ví dụ: node scripts/update-avatar.js new-avatar.jpg');
  process.exit(1);
}

updateAvatar(newImageName);
