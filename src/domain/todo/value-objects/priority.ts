import { ValueObject } from '@/domain/shared/value-object';

interface PriorityProps {
  value: number;
}

export class Priority extends ValueObject<PriorityProps> {
  private constructor(props: PriorityProps) {
    super(props);
  }
  
  static create(position: number): Priority {
    if (position < 0) {
      throw new Error('Priority position cannot be negative');
    }
    return new Priority({ value: position });
  }
  
  get value(): number {
    return this.props.value;
  }
  
  isHigherThan(other: Priority): boolean {
    return this.value < other.value;
  }
}