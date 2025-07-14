import { ValueObject } from '@/domain/shared/value-object';

interface TodoIdProps {
  value: string;
}

export class TodoId extends ValueObject<TodoIdProps> {
  private constructor(props: TodoIdProps) {
    super(props);
  }
  
  static create(id?: string): TodoId {
    return new TodoId({ value: id || crypto.randomUUID() });
  }
  
  get value(): string {
    return this.props.value;
  }
  
  toString(): string {
    return this.value;
  }
}