export interface ApiResponse<T> {
    status: boolean;
    message: string;
    data: T;
}

export interface RfpResRecord // RequestForProposalRecord
{
    rfpId: number;
    vendors: VendorRecord[];
    parsedUserInput: any;
}

export interface VendorRecord
{
    id: number;
    name: string;
    email: string;
    description: string;
}

export interface RfpSelectedVendorsReq {
    rfpId: number;
    vendorIds: number[];
}