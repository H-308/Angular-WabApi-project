import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Ticket } from '../models/ticketModel';
import { ApiConfigService } from './api-config.service';

@Injectable({
  providedIn: 'root',
})
export class TicketService {

  httpClient: HttpClient = inject(HttpClient);
  apiConfig: ApiConfigService = inject(ApiConfigService);

  get BASE_URL(): string {
    return this.apiConfig.getEndpoint('/api/purchases');
  }

  getAuthHeader() {
    const token = localStorage.getItem('authToken') || '';
    if (!token) {
      alert('אין טוקן תקף, מעביר להתחברות...');
      // פה בעתיד תעשי ניתוב ל-login
      return;
    }
    const httpHeaders = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    return httpHeaders;
  }

  // 🎟 שליפת כל הכרטיסים של מתנה מסוימת (למנהל)
  getTicketsByGiftId(giftId: number) {
    return this.httpClient.get<Ticket[]>(
      `${this.BASE_URL}/tickets-by-gift/${giftId}`,
      { headers: this.getAuthHeader() }
    );
  }

  
}
