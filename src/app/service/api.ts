import { Injectable } from '@angular/core';

export interface ApiResponse<T extends any> {
  code: number;
  msg: string;
  dateTime: string | Date;
  res: T;
}

@Injectable({
  providedIn: 'root',
})
export class Api {}
