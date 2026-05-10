import { PipeTransform, Injectable, ArgumentMetadata } from '@nestjs/common';
import sanitizeHtml = require('sanitize-html');

@Injectable()
export class SanitizePipe implements PipeTransform {
  transform(value: any, metadata: ArgumentMetadata) {
    if (metadata.type !== 'body' || typeof value !== 'object' || value === null) {
      return value;
    }

    return this.sanitizeObject(value);
  }

  private sanitizeObject(obj: any): any {
    const sanitized: any = {};

    for (const key in obj) {
      if (typeof obj[key] === 'string') {
        sanitized[key] = sanitizeHtml(obj[key], {
          allowedTags: [],
          allowedAttributes: {},
        }).trim();
      } else if (typeof obj[key] === 'object' && obj[key] !== null && !Array.isArray(obj[key])) {
        sanitized[key] = this.sanitizeObject(obj[key]);
      } else if (Array.isArray(obj[key])) {
        sanitized[key] = obj[key].map((item: any) =>
          typeof item === 'object' ? this.sanitizeObject(item) : (typeof item === 'string' ? sanitizeHtml(item, { allowedTags: [], allowedAttributes: {} }).trim() : item)
        );
      } else {
        sanitized[key] = obj[key];
      }
    }

    return sanitized;
  }
}
