export type AddonType = {
  id: string;
  name: string;
  amount: number;
  isActive: boolean;
  isDeleted: boolean;
  isGstApplicable: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
};

export interface BillAddon {
  id: string;
  typeId: string;
  quantity: number;
  amount: number;
  type: {
    id: string;
    name: string;
    amount: number;
    isGstApplicable: boolean;
  };
}