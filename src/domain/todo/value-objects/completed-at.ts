import { ValueObject } from '@/domain/shared/value-object';
import { InvalidValueError } from '@/domain/shared/errors/invalid-value.error';

interface CompletedAtProps {
  value: Date | null;
}

export class CompletedAt extends ValueObject<CompletedAtProps> {
  private constructor(props: CompletedAtProps) {
    super(props);
  }

  public static create(value?: Date | null): CompletedAt {
    if (value !== undefined && value !== null && !(value instanceof Date)) {
      throw new InvalidValueError('CompletedAt must be a Date object or null');
    }

    if (value instanceof Date && isNaN(value.getTime())) {
      throw new InvalidValueError('CompletedAt must be a valid Date');
    }

    return new CompletedAt({ value: value ?? null });
  }

  public static fromString(dateString: string | null): CompletedAt {
    if (!dateString) {
      return new CompletedAt({ value: null });
    }

    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      throw new InvalidValueError('Invalid date string provided');
    }

    return new CompletedAt({ value: date });
  }

  public get value(): Date | null {
    return this.props.value;
  }

  public toString(): string | null {
    return this.props.value ? this.props.value.toISOString() : null;
  }

  public toJSON(): string | null {
    return this.toString();
  }

  public isCompleted(): boolean {
    return this.props.value !== null;
  }

  public getRelativeTime(): string | null {
    if (!this.props.value) return null;

    const now = new Date();
    const diffMs = now.getTime() - this.props.value.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays === 1) return 'yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} week${Math.floor(diffDays / 7) > 1 ? 's' : ''} ago`;
    if (diffDays < 365) return `${Math.floor(diffDays / 30)} month${Math.floor(diffDays / 30) > 1 ? 's' : ''} ago`;
    return `${Math.floor(diffDays / 365)} year${Math.floor(diffDays / 365) > 1 ? 's' : ''} ago`;
  }

  public getDateGroup(): 'today' | 'yesterday' | 'thisWeek' | 'older' | null {
    if (!this.props.value) return null;

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);

    const completedDate = new Date(
      this.props.value.getFullYear(),
      this.props.value.getMonth(),
      this.props.value.getDate()
    );

    if (completedDate.getTime() >= today.getTime()) return 'today';
    if (completedDate.getTime() >= yesterday.getTime()) return 'yesterday';
    if (completedDate.getTime() >= weekAgo.getTime()) return 'thisWeek';
    return 'older';
  }
}