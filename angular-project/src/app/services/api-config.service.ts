import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ApiConfigService {
  private apiUrl: string = environment.apiUrl;

  getApiUrl(): string {
    return this.apiUrl;
  }

  getEndpoint(path: string): string {
    return `${this.apiUrl}${path}`;
  }
}
