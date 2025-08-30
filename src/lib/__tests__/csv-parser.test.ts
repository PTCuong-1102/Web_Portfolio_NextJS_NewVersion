import { CSVParser, HomeDataSchema, WorkExperienceSchema } from '../csv-parser';

describe('CSVParser', () => {
  let parser: CSVParser;

  beforeEach(() => {
    parser = new CSVParser();
  });

  describe('Basic CSV parsing', () => {
    it('should parse simple CSV content correctly', () => {
      const csvContent = 'name,age,city\nJohn,25,New York\nJane,30,London';
      const result = parser.parse(csvContent);

      expect(result.errors).toHaveLength(0);
      expect(result.data).toHaveLength(2);
      expect(result.data[0]).toEqual({
        name: 'John',
        age: '25',
        city: 'New York'
      });
    });

    it('should handle quoted fields with commas', () => {
      const csvContent = 'name,description\n"John Doe","A person, who likes coding"\n"Jane Smith","An engineer, working remotely"';
      const result = parser.parse(csvContent);

      expect(result.errors).toHaveLength(0);
      expect(result.data).toHaveLength(2);
      expect(result.data[0].description).toBe('A person, who likes coding');
    });

    it('should handle escaped quotes', () => {
      const csvContent = 'name,quote\n"John","He said ""Hello World"""\n"Jane","She replied ""Hi there!"""';
      const result = parser.parse(csvContent);

      expect(result.errors).toHaveLength(0);
      expect(result.data[0].quote).toBe('He said "Hello World"');
    });

    it('should handle empty fields', () => {
      const csvContent = 'name,middle,last\nJohn,,Doe\n,Jane,Smith';
      const result = parser.parse(csvContent);

      expect(result.errors).toHaveLength(0);
      expect(result.data[0]).toEqual({
        name: 'John',
        middle: '',
        last: 'Doe'
      });
    });
  });

  describe('Error handling', () => {
    it('should handle empty content', () => {
      const result = parser.parse('');
      expect(result.errors).toContain('Invalid or empty CSV content');
    });

    it('should handle missing headers', () => {
      const result = parser.parse('\\n\\n');
      expect(result.warnings).toContain('CSV file is empty');
    });

    it('should detect empty headers', () => {
      const csvContent = 'name,,age\nJohn,25,30';
      const result = parser.parse(csvContent);
      expect(result.errors.some(error => error.includes('Empty header'))).toBe(true);
    });

    it('should warn about mismatched column counts', () => {
      const csvContent = 'name,age,city\nJohn,25\nJane,30,London,Extra';
      const result = parser.parse(csvContent);
      
      expect(result.warnings.some(warning => warning.includes('Missing values'))).toBe(true);
      expect(result.warnings.some(warning => warning.includes('Extra values'))).toBe(true);
    });
  });

  describe('Security features', () => {
    it('should sanitize CSV injection attempts', () => {
      const maliciousContent = '=cmd|/C calc\n+HYPERLINK("http://evil.com")\n-2+5+cmd|"/c calc"\n@SUM(1+1)*cmd|\'/c calc\'';
      const sanitized = CSVParser.sanitizeCSVContent(maliciousContent);
      
      expect(sanitized).not.toContain('=cmd');
      expect(sanitized).not.toContain('+HYPERLINK');
      expect(sanitized).not.toContain('-2+5+cmd');
      expect(sanitized).not.toContain('@SUM');
    });

    it('should remove script tags', () => {
      const maliciousContent = '<script>alert("xss")</script>\njavascript:alert("xss")';
      const sanitized = CSVParser.sanitizeCSVContent(maliciousContent);
      
      expect(sanitized).not.toContain('<script>');
      expect(sanitized).not.toContain('javascript:');
    });
  });

  describe('Schema validation', () => {
    it('should validate home data schema correctly', () => {
      const validData = [
        { name: 'John Doe', title: 'Developer', description: 'Full-stack developer', avatar_image: 'avatar.jpg' }
      ];
      
      const result = CSVParser.validateSchema(validData, HomeDataSchema);
      expect(result.errors).toHaveLength(0);
      expect(result.validData).toHaveLength(1);
    });

    it('should catch schema validation errors', () => {
      const invalidData = [
        { name: '', title: 'Developer', description: '', avatar_image: 'avatar.jpg' }
      ];
      
      const result = CSVParser.validateSchema(invalidData, HomeDataSchema);
      expect(result.errors.length).toBeGreaterThan(0);
      expect(result.validData).toHaveLength(0);
    });

    it('should validate work experience schema', () => {
      const validData = [
        { 
          title: 'Software Engineer', 
          company: 'Tech Corp', 
          period: '2020-2023', 
          description: 'Developed applications',
          achievements: 'Led team;Increased performance'
        }
      ];
      
      const result = CSVParser.validateSchema(validData, WorkExperienceSchema);
      expect(result.errors).toHaveLength(0);
      expect(result.validData).toHaveLength(1);
    });
  });

  describe('Configuration options', () => {
    it('should respect custom delimiter', () => {
      const customParser = new CSVParser({ delimiter: ';' });
      const csvContent = 'name;age;city\nJohn;25;New York';
      const result = customParser.parse(csvContent);

      expect(result.errors).toHaveLength(0);
      expect(result.data[0]).toEqual({
        name: 'John',
        age: '25',
        city: 'New York'
      });
    });

    it('should respect trim option', () => {
      const noTrimParser = new CSVParser({ trim: false });
      const csvContent = 'name,age\n  John  ,  25  ';
      const result = noTrimParser.parse(csvContent);

      expect(result.data[0].name).toBe('  John  ');
      expect(result.data[0].age).toBe('  25  ');
    });

    it('should skip empty lines when configured', () => {
      const csvContent = 'name,age\nJohn,25\n\n\nJane,30';
      const result = parser.parse(csvContent);

      expect(result.data).toHaveLength(2);
      expect(result.data[1].name).toBe('Jane');
    });
  });
});
