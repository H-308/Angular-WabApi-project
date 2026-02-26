import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Donor } from '../models/donorModel';
import { DonorDTO } from '../models/Dto/donorDto';
import { ApiConfigService } from './api-config.service';

@Injectable({
  providedIn: 'root'
})
export class DonorService {
  httpClient: HttpClient = inject(HttpClient);
  apiConfig: ApiConfigService = inject(ApiConfigService);

  get BASE_URL(): string {
    return this.apiConfig.getEndpoint('/api/donor');
  }

  getAuthHeader() {
    const token = localStorage.getItem('authToken') || '';
    if (!token) {
      alert('אין טוקן תקף, מעביר להתחברות...');
      //להעביר להתחברות
      return;
    }
    const httpHeaders = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    return httpHeaders;
  }

  getAll() {
    return this.httpClient.get<Donor[]>(this.BASE_URL, { headers: this.getAuthHeader() });
  }

  getByName(firstName: string, lastName: string) {
    return this.httpClient.get<Donor>(this.BASE_URL + '/name', { params: { firstName, lastName }, headers: this.getAuthHeader() }
    );
  }
  update(item: DonorDTO, id: number) {
    return this.httpClient.put<DonorDTO>(this.BASE_URL + '/' + id, item, { headers: this.getAuthHeader() });
  }
  add(item: DonorDTO) {
    return this.httpClient.post<DonorDTO>(this.BASE_URL, item, { headers: this.getAuthHeader() });
  }
  delete(id: number) {
    return this.httpClient.delete<void>(this.BASE_URL + `/${id}`, { headers: this.getAuthHeader() });
  }

}
