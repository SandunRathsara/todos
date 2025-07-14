export abstract class Entity<T> {
  protected readonly _id: T;
  
  constructor(id: T) {
    this._id = id;
  }
  
  equals(entity: Entity<T>): boolean {
    return entity._id === this._id;
  }
  
  get id(): T {
    return this._id;
  }
}