import { z } from 'zod';

export interface CSVRow {
  [key: string]: string;
}

export interface CSVParseOptions {
  delimiter?: string;
  quote?: string;
  escape?: string;
  skipEmptyLines?: boolean;
  trim?: boolean;
}

export interface CSVParseResult {
  data: CSVRow[];
  errors: string[];
  warnings: string[];
}

export class CSVParser {
  private options: Required<CSVParseOptions>;

  constructor(options: CSVParseOptions = {}) {
    this.options = {
      delimiter: options.delimiter ?? ',',
      quote: options.quote ?? '"',
      escape: options.escape ?? '"',
      skipEmptyLines: options.skipEmptyLines ?? true,
      trim: options.trim ?? true,
    };
  }

  /**
   * Parse CSV content with advanced error handling
   */
  parse(content: string): CSVParseResult {
    const result: CSVParseResult = {
      data: [],
      errors: [],
      warnings: []
    };

    try {
      if (!content || typeof content !== 'string') {
        result.errors.push('Invalid or empty CSV content');
        return result;
      }

      const lines = this.splitLines(content);
      
      if (lines.length === 0) {
        result.warnings.push('CSV file is empty');
        return result;
      }

      // Parse header row
      const headerLine = lines[0];
      const headers = this.parseLine(headerLine);
      
      if (headers.length === 0) {
        result.errors.push('No headers found in CSV file');
        return result;
      }

      // Validate headers
      const headerValidation = this.validateHeaders(headers);
      if (headerValidation.errors.length > 0) {
        result.errors.push(...headerValidation.errors);
      }
      if (headerValidation.warnings.length > 0) {
        result.warnings.push(...headerValidation.warnings);
      }

      // Parse data rows
      for (let i = 1; i < lines.length; i++) {
        const line = lines[i];
        
        if (this.options.skipEmptyLines && !line.trim()) {
          continue;
        }

        try {
          const values = this.parseLine(line);
          const row = this.createRow(headers, values, i + 1);
          
          if (row.errors.length > 0) {
            result.errors.push(...row.errors);
          }
          if (row.warnings.length > 0) {
            result.warnings.push(...row.warnings);
          }
          
          if (row.data) {
            result.data.push(row.data);
          }
        } catch (error) {
          result.errors.push(`Error parsing line ${i + 1}: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
      }

    } catch (error) {
      result.errors.push(`Critical parsing error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }

    return result;
  }

  /**
   * Split content into lines, handling different line endings
   */
  private splitLines(content: string): string[] {
    return content.split(/\r?\n/);
  }

  /**
   * Parse a single CSV line, handling quotes and escapes
   */
  private parseLine(line: string): string[] {
    const { delimiter, quote, escape } = this.options;
    const values: string[] = [];
    let current = '';
    let inQuotes = false;
    let i = 0;

    while (i < line.length) {
      const char = line[i];
      const nextChar = line[i + 1];

      if (char === quote) {
        if (inQuotes && nextChar === quote) {
          // Escaped quote
          current += quote;
          i += 2;
        } else {
          // Toggle quote state
          inQuotes = !inQuotes;
          i++;
        }
      } else if (char === delimiter && !inQuotes) {
        // End of field
        values.push(this.options.trim ? current.trim() : current);
        current = '';
        i++;
      } else {
        current += char;
        i++;
      }
    }

    // Add the last field
    values.push(this.options.trim ? current.trim() : current);

    return values;
  }

  /**
   * Validate CSV headers
   */
  private validateHeaders(headers: string[]): { errors: string[]; warnings: string[] } {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Check for empty headers
    headers.forEach((header, index) => {
      if (!header.trim()) {
        errors.push(`Empty header found at column ${index + 1}`);
      }
    });

    // Check for duplicate headers
    const duplicates = headers.filter((header, index) => headers.indexOf(header) !== index);
    if (duplicates.length > 0) {
      warnings.push(`Duplicate headers found: ${duplicates.join(', ')}`);
    }

    return { errors, warnings };
  }

  /**
   * Create a row object from headers and values
   */
  private createRow(headers: string[], values: string[], lineNumber: number): {
    data: CSVRow | null;
    errors: string[];
    warnings: string[];
  } {
    const errors: string[] = [];
    const warnings: string[] = [];

    if (values.length !== headers.length) {
      if (values.length < headers.length) {
        warnings.push(`Line ${lineNumber}: Missing values (expected ${headers.length}, got ${values.length})`);
      } else {
        warnings.push(`Line ${lineNumber}: Extra values (expected ${headers.length}, got ${values.length})`);
      }
    }

    const row: CSVRow = {};
    headers.forEach((header, index) => {
      row[header] = values[index] || '';
    });

    return {
      data: row,
      errors,
      warnings
    };
  }

  /**
   * Sanitize CSV content to prevent injection attacks
   */
  static sanitizeCSVContent(content: string): string {
    // Remove potential CSV injection patterns
    const dangerousPatterns = [
      /^[\s]*[\+\-\=\@]/gm, // Formulas starting with +, -, =, @
      /^\s*<script/gmi,     // Script tags
      /^\s*javascript:/gmi, // JavaScript protocols
    ];

    let sanitized = content;
    dangerousPatterns.forEach(pattern => {
      sanitized = sanitized.replace(pattern, '');
    });

    return sanitized;
  }

  /**
   * Validate CSV schema using Zod
   */
  static validateSchema<T>(data: CSVRow[], schema: z.ZodSchema<T>): {
    validData: T[];
    errors: string[];
  } {
    const validData: T[] = [];
    const errors: string[] = [];

    data.forEach((row, index) => {
      try {
        const validatedRow = schema.parse(row);
        validData.push(validatedRow);
      } catch (error) {
        if (error instanceof z.ZodError) {
          const issues = error.issues.map(issue => 
            `Row ${index + 1}, field '${issue.path.join('.')}': ${issue.message}`
          );
          errors.push(...issues);
        } else {
          errors.push(`Row ${index + 1}: Unknown validation error`);
        }
      }
    });

    return { validData, errors };
  }
}

/**
 * Zod schemas for validation
 */
export const HomeDataSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  title: z.string().min(1, 'Title is required'),
  description: z.string().min(1, 'Description is required'),
  avatar_image: z.string().min(1, 'Avatar image is required')
});

export const WorkExperienceSchema = z.object({
  title: z.string().min(1, 'Job title is required'),
  company: z.string().min(1, 'Company is required'),
  period: z.string().min(1, 'Period is required'),
  description: z.string().min(1, 'Description is required'),
  achievements: z.string().optional().default('')
});

export const EducationSchema = z.object({
  degree: z.string().min(1, 'Degree is required'),
  institution: z.string().min(1, 'Institution is required'),
  period: z.string().min(1, 'Period is required'),
  description: z.string().optional().default('')
});

export const SkillSchema = z.object({
  category: z.string().min(1, 'Category is required'),
  skill: z.string().min(1, 'Skill is required')
});

export const CertificateSchema = z.object({
  name: z.string().min(1, 'Certificate name is required'),
  issuer: z.string().min(1, 'Issuer is required'),
  date: z.string().min(1, 'Date is required'),
  description: z.string().optional().default('')
});

export const ProjectSchema = z.object({
  title: z.string().min(1, 'Project title is required'),
  description: z.string().min(1, 'Description is required'),
  image: z.string().min(1, 'Image is required'),
  technologies: z.string().optional().default(''),
  live_demo: z.string().url('Invalid live demo URL').or(z.literal('')),
  source_code: z.string().url('Invalid source code URL').or(z.literal(''))
});

export type HomeData = z.infer<typeof HomeDataSchema>;
export type WorkExperience = z.infer<typeof WorkExperienceSchema>;
export type Education = z.infer<typeof EducationSchema>;
export type Skill = z.infer<typeof SkillSchema>;
export type Certificate = z.infer<typeof CertificateSchema>;
export type Project = z.infer<typeof ProjectSchema>;
