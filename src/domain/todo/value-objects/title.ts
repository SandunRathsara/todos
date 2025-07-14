import { ValueObject } from '@/domain/shared/value-object';
import { InputValidator } from '@/infrastructure/security/input-validator';

interface TitleProps {
  value: string;
}

export class Title extends ValueObject<TitleProps> {
  private constructor(props: TitleProps) {
    super(props);
  }
  
  static create(value: string): Title {
    if (!InputValidator.isValidTitle(value)) {
      throw new Error('Invalid title format');
    }
    
    const sanitized = InputValidator.sanitizeText(value.trim());
    return new Title({ value: sanitized });
  }
  
  get value(): string {
    return this.props.value;
  }
}