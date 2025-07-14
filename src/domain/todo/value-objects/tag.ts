import { ValueObject } from '@/domain/shared/value-object';
import { InputValidator } from '@/infrastructure/security/input-validator';

interface TagProps {
  value: string;
}

export class Tag extends ValueObject<TagProps> {
  private constructor(props: TagProps) {
    super(props);
  }
  
  static create(value: string): Tag {
    if (!InputValidator.isValidTag(value)) {
      throw new Error('Invalid tag format');
    }
    
    const sanitized = InputValidator.sanitizeTag(value);
    return new Tag({ value: sanitized });
  }
  
  get value(): string {
    return this.props.value;
  }
}