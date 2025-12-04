import { Component, signal } from '@angular/core';
import { MATERIAL_MODULES } from '../../imports/mat.import';
import { Observable } from 'rxjs';
import { ApiResponse, RfpResRecord } from '../../api-reponse/api.response';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RfpService } from '../../services/rpf-service/rfp.service';

@Component({
  selector: 'app-rfp',
  standalone: true,
  imports: [
    MATERIAL_MODULES,
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
  ],
  templateUrl: './rfp.component.html',
  styleUrl: './rfp.component.scss'
})
export class RfpComponent 
{
  toppingList: string[] = ['Extra cheese', 'Mushroom', 'Onion', 'Pepperoni', 'Sausage', 'Tomato'];
  userFG!: FormGroup;
  selectedVendorsFG!: FormGroup;
  vendors$!: Observable<ApiResponse<RfpResRecord>> 
  vendors!: RfpResRecord;
  aiParseUserInput = signal<boolean>(false);
  isLoading = signal<boolean>(false);
  currentRfpId = signal<number | null>(null);
  mailSentMsg!: string;
  aiAnalysisResult = signal<string>('');

  constructor(
    private fb: FormBuilder,
    private rfpService: RfpService) {}

  ngOnInit(): void {
    this.initFGs();
  }

  initFGs() 
  {
    this.userFG = this.fb.group({
      userPrompt: ['', Validators.required],
    });

    this.selectedVendorsFG = this.fb.group({
      rfpId: [null, Validators.required],
      vendorIds: [null, Validators.required]
    });
  }

  onGenerateRfp() {
    
    this.selectedVendorsFG.reset();

    if(this.userFG.value.userPrompt === '') {
      return alert("This field is required!");
    }
    
    this.isLoading.set(true);
    
    // send userPrompt to backend
    this.vendors$ = this.rfpService.understandUserRequirement(this.userFG.value.userPrompt);

    // debug
    this.vendors$.subscribe({
      next: (res)=> {
        if(res.status) {
          this.vendors = res.data;
          console.log("vendor-res: ", this.vendors);

          if(this.vendors) {
            this.aiParseUserInput.set(true);
            this.currentRfpId.set(this.vendors.rfpId);
            this.selectedVendorsFG.get("rfpId")?.setValue(this.currentRfpId());
          } else {
            alert(res.message|| "Something went wrong");
          }
        } else {
          alert(res.message|| "Something went wrong");
        }
        this.isLoading.set(false);
      },
      error: (err)=> {
        this.isLoading.set(false);
        console.log("error while understandUserRequirement: ", err);
      }
    })
  }

  onSendEmails() 
  {
    if(!this.selectedVendorsFG.valid) {
      return alert("Please Select atleast one vendor!");
    }

    this.isLoading.set(true);

    const res$ = this.rfpService.sendProposalEmailToSelectedVendors(
      this.selectedVendorsFG.value.rfpId, 
      this.selectedVendorsFG.value.vendorIds
    );

    res$.subscribe({
      next: (res)=> {
        if(res.status && res.data) {
          this.isLoading.set(false);
          this.mailSentMsg = res.message;
          
        } else {
          alert("Something went wrong!");
        }
        this.isLoading.set(false);
      },
      error: (err)=> {
        this.isLoading.set(false);
        console.log("error while sendProposalEmailToSelectedVendors: ", err);
      }
    })
  }

  onAnalyze() {
    this.isLoading.set(true);

    const res$ = this.rfpService.compareProposalsByRfpIdAndVendorIds(
      this.selectedVendorsFG.value.rfpId, 
      this.selectedVendorsFG.value.vendorIds
    );

    // const res$ = this.rfpService.compareProposalsByRfpIdAndVendorIds(
    //   43, 
    //   [1, 2]
    // );

    res$.subscribe({
      next: (res)=> {
        if(res.status && res.data) {
          this.isLoading.set(false);
          this.aiAnalysisResult.set(res.data);
          console.log("aiAnalysis: ", res);
        } else {
          alert("Something went wrong!");
        }
        this.isLoading.set(false);
      },
      error: (err)=> {
        this.isLoading.set(false);
        console.log("error while compareProposalsByRfpIdAndVendorIds: ", err);
      }
    })
  }
}
