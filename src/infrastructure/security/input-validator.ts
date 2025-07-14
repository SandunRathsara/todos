export class InputValidator {
  private static readonly XSS_PATTERNS = [
    /<script/i,
    /javascript:/i,
    /on\w+\s*=/i,
    /<iframe/i,
    /<object/i,
    /<embed/i,
    /eval\(/i,
    /expression\(/i,
    /<img[^>]+src[\\s]*=[\\s]*["\']javascript:/i
  ];
  
  static sanitizeText(input: string): string {
    if (!input) return '';
    
    let sanitized = input.trim();
    
    sanitized = sanitized
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;')
      .replace(/\//g, '&#x2F;');
    
    return sanitized;
  }
  
  static validateText(input: string): boolean {
    if (!input) return true;
    
    return !this.XSS_PATTERNS.some(pattern => pattern.test(input));
  }
  
  static sanitizeTag(input: string): string {
    if (!input) return '';
    
    return input
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, '')
      .substring(0, 50);
  }
  
  static isValidTag(input: string): boolean {
    if (!input) return false;
    
    const sanitized = this.sanitizeTag(input);
    return sanitized.length > 0 && sanitized.length <= 50;
  }
  
  static isValidTitle(input: string): boolean {
    if (!input || input.trim().length === 0) return false;
    if (input.length > 200) return false;
    
    return this.validateText(input);
  }
  
  static isValidDescription(input: string): boolean {
    if (input.length > 1000) return false;
    
    return this.validateText(input);
  }
}