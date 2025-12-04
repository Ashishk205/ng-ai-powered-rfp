import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environment/env.prod';
import { catchError, Observable, throwError } from 'rxjs';
import { ApiResponse, RfpResRecord, RfpSelectedVendorsReq } from '../../api-reponse/api.response';

@Injectable({
  providedIn: 'root'
})
export class RfpService {

  private baseUrl = `${environment.apiUrl}/api/v1/ai/rfp`;

  constructor(private http: HttpClient) { }

  public understandUserRequirement(description: string): Observable<ApiResponse<RfpResRecord>>
  {
    const url = `${this.baseUrl}/understandUserRequirement`;
    return this.http.get<ApiResponse<RfpResRecord>>(url, {
      params: { description: description }
    }).pipe(
      catchError(err=> {
        console.log("Error while understandUserRequirement(): ", err);
        return throwError(()=> new Error(err));
      })
    );
  }

  public sendProposalEmailToSelectedVendors(rfpId: number, vendorIds: number[]): Observable<ApiResponse<boolean>>
  {
    const payload = {
      rfpId: rfpId,
      vendorIds: vendorIds
    }
    
    const url = `${this.baseUrl}/sendProposalEmailToSelectedVendors`;
    return this.http.post<ApiResponse<boolean>>(url, payload)
    .pipe(
      catchError(err=> {
        console.log("Error while sendProposalEmailToSelectedVendors: ", err);
        return throwError(()=> new Error(err));
      })
    );
  }

  public compareProposalsByRfpIdAndVendorIds(rfpId: number, vendorIds: number[]): Observable<ApiResponse<string>>
  {
    const payload = {
      rfpId: rfpId,
      vendorIds: vendorIds
    }

    const url = `${this.baseUrl}/compareProposalsByRfpIdAndVendorIds`;
    return this.http.post<ApiResponse<string>>(url, payload);
  }
}
