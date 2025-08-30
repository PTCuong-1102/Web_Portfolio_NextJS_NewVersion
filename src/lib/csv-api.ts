export interface CSVRow {
  [key: string]: string;
}

export interface FetchCSVResult {
  data: CSVRow[];
  meta?: {
    rowCount: number;
    errors: string[];
    warnings: string[];
    timestamp: string;
  };
  success: boolean;
  error?: string;
}

// Cache for client-side requests
const clientCache = new Map<string, { data: FetchCSVResult; timestamp: number }>();
const CLIENT_CACHE_DURATION = 2 * 60 * 1000; // 2 minutes

export async function fetchCSVData(filePath: string, useCache: boolean = true): Promise<FetchCSVResult> {
  // Check client cache first
  if (useCache) {
    const cached = clientCache.get(filePath);
    if (cached && Date.now() - cached.timestamp < CLIENT_CACHE_DURATION) {
      return cached.data;
    }
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout
    
    const response = await fetch(`/api/csv?file=${encodeURIComponent(filePath)}`, {
      signal: controller.signal,
      headers: {
        'Accept': 'application/json',
        'Cache-Control': 'no-cache'
      }
    });
    
    clearTimeout(timeoutId);
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(`Failed to fetch CSV data: ${response.status} - ${errorData.error || response.statusText}`);
    }
    
    const result = await response.json();
    
    // Validate response structure
    if (!result || typeof result !== 'object') {
      throw new Error('Invalid response format');
    }
    
    const fetchResult: FetchCSVResult = {
      data: Array.isArray(result.data) ? result.data : [],
      meta: result.meta,
      success: true
    };
    
    // Cache successful results
    if (useCache && fetchResult.success) {
      clientCache.set(filePath, {
        data: fetchResult,
        timestamp: Date.now()
      });
    }
    
    // Log warnings if any
    if (result.meta?.warnings?.length > 0) {
      console.warn(`CSV warnings for ${filePath}:`, result.meta.warnings);
    }
    
    // Log errors if any
    if (result.meta?.errors?.length > 0) {
      console.error(`CSV errors for ${filePath}:`, result.meta.errors);
    }
    
    return fetchResult;
    
  } catch (error) {
    console.error(`Error fetching CSV data for ${filePath}:`, error);
    
    return {
      data: [],
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
}

// Legacy function for backward compatibility
export async function fetchCSVDataLegacy(filePath: string): Promise<CSVRow[]> {
  const result = await fetchCSVData(filePath);
  return result.data;
}

export function getImagePath(filename: string): string {
  if (!filename) {
    return '/data/images/placeholder.jpg';
  }
  
  // Sanitize filename to prevent path traversal but preserve file extension
  const sanitizedFilename = filename.replace(/[\/\\]/g, '_').replace(/\.\./g, '_');
  return `/data/images/${sanitizedFilename}`;
}

export function validateImageExtension(filename: string): boolean {
  const allowedExtensions = ['.jpg', '.jpeg', '.png', '.webp', '.avif'];
  const ext = filename.toLowerCase().substring(filename.lastIndexOf('.'));
  return allowedExtensions.includes(ext);
}

// Helper function to clear cache
export function clearCSVCache(filePath?: string): void {
  if (filePath) {
    clientCache.delete(filePath);
  } else {
    clientCache.clear();
  }
}
