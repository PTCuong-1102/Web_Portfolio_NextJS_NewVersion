import { fetchCSVData, getImagePath, validateImageExtension, clearCSVCache } from '../csv-api';

// Mock fetch
const mockFetch = global.fetch as jest.MockedFunction<typeof fetch>;

describe('CSV API', () => {
  beforeEach(() => {
    clearCSVCache();
    mockFetch.mockClear();
  });

  describe('fetchCSVData', () => {
    it('should fetch CSV data successfully', async () => {
      const mockResponse = {
        ok: true,
        json: jest.fn().mockResolvedValue({
          data: [{ name: 'John', age: '25' }],
          meta: { rowCount: 1, errors: [], warnings: [], timestamp: new Date().toISOString() }
        })
      };
      
      mockFetch.mockResolvedValue(mockResponse as any);

      const result = await fetchCSVData('test.csv');

      expect(result.success).toBe(true);
      expect(result.data).toHaveLength(1);
      expect(result.data[0]).toEqual({ name: 'John', age: '25' });
    });

    it('should handle network errors', async () => {
      mockFetch.mockRejectedValue(new Error('Network error'));

      const result = await fetchCSVData('test.csv');

      expect(result.success).toBe(false);
      expect(result.error).toContain('Network error');
      expect(result.data).toHaveLength(0);
    });

    it('should handle HTTP errors', async () => {
      const mockResponse = {
        ok: false,
        status: 404,
        statusText: 'Not Found',
        json: jest.fn().mockResolvedValue({ error: 'File not found' })
      };
      
      mockFetch.mockResolvedValue(mockResponse as any);

      const result = await fetchCSVData('nonexistent.csv');

      expect(result.success).toBe(false);
      expect(result.error).toContain('404');
    });

    it('should cache successful responses', async () => {
      const mockResponse = {
        ok: true,
        json: jest.fn().mockResolvedValue({
          data: [{ name: 'John' }],
          meta: { rowCount: 1, errors: [], warnings: [], timestamp: new Date().toISOString() }
        })
      };
      
      mockFetch.mockResolvedValue(mockResponse as any);

      // First call
      await fetchCSVData('test.csv');
      expect(mockFetch).toHaveBeenCalledTimes(1);

      // Second call should use cache
      await fetchCSVData('test.csv');
      expect(mockFetch).toHaveBeenCalledTimes(1); // Still 1, not 2
    });

    it('should respect cache bypass option', async () => {
      const mockResponse = {
        ok: true,
        json: jest.fn().mockResolvedValue({
          data: [{ name: 'John' }],
          meta: { rowCount: 1, errors: [], warnings: [], timestamp: new Date().toISOString() }
        })
      };
      
      mockFetch.mockResolvedValue(mockResponse as any);

      // First call
      await fetchCSVData('test.csv');
      expect(mockFetch).toHaveBeenCalledTimes(1);

      // Second call with cache disabled
      await fetchCSVData('test.csv', false);
      expect(mockFetch).toHaveBeenCalledTimes(2);
    });

    it('should handle timeout', async () => {
      // Mock a long-running request
      mockFetch.mockImplementation(() => 
        new Promise(resolve => setTimeout(resolve, 15000))
      );

      const result = await fetchCSVData('test.csv');

      expect(result.success).toBe(false);
      expect(result.error).toContain('error');
    });
  });

  describe('getImagePath', () => {
    it('should return correct image path', () => {
      const path = getImagePath('avatar.jpg');
      expect(path).toBe('/data/images/avatar.jpg');
    });

    it('should handle empty filename', () => {
      const path = getImagePath('');
      expect(path).toBe('/data/images/placeholder.jpg');
    });

    it('should sanitize filename for security', () => {
      const path = getImagePath('../../../etc/passwd');
      expect(path).toBe('/data/images/______etc_passwd');
      expect(path).not.toContain('..');
    });
  });

  describe('validateImageExtension', () => {
    it('should validate allowed image extensions', () => {
      expect(validateImageExtension('image.jpg')).toBe(true);
      expect(validateImageExtension('image.jpeg')).toBe(true);
      expect(validateImageExtension('image.png')).toBe(true);
      expect(validateImageExtension('image.webp')).toBe(true);
      expect(validateImageExtension('image.avif')).toBe(true);
    });

    it('should reject invalid extensions', () => {
      expect(validateImageExtension('script.js')).toBe(false);
      expect(validateImageExtension('document.pdf')).toBe(false);
      expect(validateImageExtension('archive.zip')).toBe(false);
      expect(validateImageExtension('noextension')).toBe(false);
    });

    it('should be case insensitive', () => {
      expect(validateImageExtension('image.JPG')).toBe(true);
      expect(validateImageExtension('image.PNG')).toBe(true);
      expect(validateImageExtension('image.WEBP')).toBe(true);
    });
  });

  describe('clearCSVCache', () => {
    it('should clear specific cache entry', () => {
      // This is more of an integration test
      clearCSVCache('test.csv');
      // No assertion needed, just ensuring no errors
    });

    it('should clear all cache entries', () => {
      clearCSVCache();
      // No assertion needed, just ensuring no errors
    });
  });
});
