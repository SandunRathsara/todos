import { ValueObject } from '@/domain/shared/value-object';

interface UserIdProps {
  value: string;
}

export class UserId extends ValueObject<UserIdProps> {
  private constructor(props: UserIdProps) {
    super(props);
  }
  
  static create(value: string): UserId {
    if (!value || value.trim().length === 0) {
      throw new Error('UserId cannot be empty');
    }
    return new UserId({ value: value.trim() });
  }
  
  get value(): string {
    return this.props.value;
  }
  
  toString(): string {
    return this.value;
  }
}