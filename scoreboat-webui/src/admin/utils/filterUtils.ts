interface Option {
  label: string;
  value: string;
}

export const PaymentStatus: Option[] = [
  { value: "All", label: "Default" },
  { value: "PENDING", label: "Pending" },
  { value: "SUCCESS", label: "Success" },
  { value: "FAILED", label: "Failed" },
  { value: "CANCELLED", label: "Cancelled" },
];

export const PlanType: Option[] = [
  { value: "All", label: "Default" },
  { value: "TRY", label: "TRY" },
  { value: "PRO", label: "PRO" },
];

export const SortBy: Option[] = [
  { value: "All", label: "Default" },
  { value: "asc", label: "Oldest First" },
  { value: "desc", label: "Newest First" },
];

export const ActiveStatus: Option[] = [
  { value: "All", label: "Default" },
  { value: "true", label: "Active Subscription" },
  { value: "false", label: "Inactive Subscription" },
];

export const ExpiredStatus: Option[] = [
  { value: "All", label: "Default" },
  { value: "expired", label: "Expired" },
  { value: "expiring-week", label: "Expiring Week" },
  { value: "expiring-month", label: "Expiring Month" },
]