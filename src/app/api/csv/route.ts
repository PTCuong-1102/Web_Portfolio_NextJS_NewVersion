import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { CSVParser, CSVParseResult } from '@/lib/csv-parser';

export interface CSVRow {
  [key: string]: string;
}

// Rate limiting cache
const requestCache = new Map<string, { data: any; timestamp: number }>();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes
const MAX_FILE_SIZE = 1024 * 1024; // 1MB
const ALLOWED_FILES = [
  'home.csv',
  'work_experience.csv', 
  'education.csv',
  'skills.csv',
  'certificates.csv',
  'projects.csv',
  'contact.csv',
  'interests.csv'
];

function validateFileName(fileName: string): boolean {
  // Check if file is in allowed list
  if (!ALLOWED_FILES.includes(fileName)) {
    return false;
  }
  
  // Check for directory traversal attempts
  if (fileName.includes('..') || fileName.includes('/') || fileName.includes('\\')) {
    return false;
  }
  
  // Check file extension
  if (!fileName.endsWith('.csv')) {
    return false;
  }
  
  return true;
}

function parseCSVContent(fileContent: string): CSVParseResult {
  try {
    // Sanitize content before parsing
    const sanitizedContent = CSVParser.sanitizeCSVContent(fileContent);
    
    // Create parser instance
    const parser = new CSVParser({
      delimiter: ',',
      quote: '"',
      skipEmptyLines: true,
      trim: true
    });
    
    // Parse with error handling
    const result = parser.parse(sanitizedContent);
    
    return result;
  } catch (error) {
    return {
      data: [],
      errors: [`Critical parsing error: ${error instanceof Error ? error.message : 'Unknown error'}`],
      warnings: []
    };
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const file = searchParams.get('file');
  
  // Validate input
  if (!file) {
    return NextResponse.json({ 
      error: 'File parameter is required',
      code: 'MISSING_FILE_PARAMETER'
    }, { status: 400 });
  }
  
  // Validate file name for security
  if (!validateFileName(file)) {
    return NextResponse.json({ 
      error: 'Invalid file name or file not allowed',
      code: 'INVALID_FILE_NAME'
    }, { status: 403 });
  }
  
  // Check cache first
  const cacheKey = `csv_${file}`;
  const cached = requestCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return NextResponse.json(cached.data, {
      headers: {
        'Cache-Control': 'public, max-age=300', // 5 minutes
        'X-Cache': 'HIT'
      }
    });
  }
  
  try {
    const fullPath = path.join(process.cwd(), 'src', 'data', 'content', file);
    
    // Check if file exists
    if (!fs.existsSync(fullPath)) {
      return NextResponse.json({ 
        error: 'CSV file not found',
        code: 'FILE_NOT_FOUND'
      }, { status: 404 });
    }
    
    // Check file size
    const stats = fs.statSync(fullPath);
    if (stats.size > MAX_FILE_SIZE) {
      return NextResponse.json({ 
        error: 'File too large',
        code: 'FILE_TOO_LARGE',
        maxSize: MAX_FILE_SIZE
      }, { status: 413 });
    }
    
    // Read and parse file
    const fileContent = fs.readFileSync(fullPath, 'utf-8');
    const parseResult = parseCSVContent(fileContent);
    
    // Prepare response
    const response = {
      data: parseResult.data,
      meta: {
        rowCount: parseResult.data.length,
        errors: parseResult.errors,
        warnings: parseResult.warnings,
        timestamp: new Date().toISOString()
      }
    };
    
    // Cache successful results
    if (parseResult.errors.length === 0) {
      requestCache.set(cacheKey, {
        data: response,
        timestamp: Date.now()
      });
    }
    
    // Set security headers
    const headers = {
      'Cache-Control': 'public, max-age=300',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'X-Cache': 'MISS'
    };
    
    return NextResponse.json(response, { headers });
    
  } catch (error) {
    console.error(`Error reading CSV file ${file}:`, error);
    
    return NextResponse.json({ 
      error: 'Failed to read CSV file',
      code: 'READ_ERROR',
      details: process.env.NODE_ENV === 'development' ? error instanceof Error ? error.message : 'Unknown error' : undefined
    }, { status: 500 });
  }
}
