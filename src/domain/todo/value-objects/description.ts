import { ValueObject } from '@/domain/shared/value-object';
import { InputValidator } from '@/infrastructure/security/input-validator';

interface DescriptionProps {
  value: string;
}

export class Description extends ValueObject<DescriptionProps> {
  private constructor(props: DescriptionProps) {
    super(props);
  }
  
  static create(value: string): Description {
    if (!InputValidator.isValidDescription(value)) {
      throw new Error('Invalid description format');
    }
    
    const sanitized = InputValidator.sanitizeText(value.trim());
    return new Description({ value: sanitized });
  }
  
  get value(): string {
    return this.props.value;
  }
}