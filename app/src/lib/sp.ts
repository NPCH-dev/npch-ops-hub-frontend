export interface SpStatus { key: string; label: string; optional: boolean }
export interface SpGroup { id: string; label: string; statuses: SpStatus[] }
export const SP_GROUPS: SpGroup[] = [
  { id: 'SP-01', label: 'Booking', statuses: [
    { key: 'BOOKING_RECEIVED', label: 'Booking Received', optional: false },
    { key: 'SALES_CONFIRMED', label: 'Sales Confirmed', optional: false },
    { key: 'HANDOVER_TO_COORDINATION', label: 'Handover to Coordination', optional: false },
    { key: 'CONTRACT_SIGNED', label: 'Contract Signed', optional: true },
    { key: 'PO_RECEIVED', label: 'PO Received', optional: true },
  ] },
  { id: 'SP-02', label: 'Planning', statuses: [
    { key: 'TRAINER_SELECTION', label: 'Trainer Selection', optional: false },
    { key: 'TRAINER_RECRUITMENT', label: 'Trainer Recruitment', optional: true },
    { key: 'CANDIDATES_IDENTIFIED', label: 'Candidates Identified', optional: false },
    { key: 'RECRUITMENT_DONE', label: 'Recruitment Done', optional: false },
    { key: 'ALIGNMENT_CALL', label: 'Alignment Call', optional: false },
    { key: 'DELIVERY_CONFIRMED', label: 'Delivery Confirmed', optional: false },
  ] },
  { id: 'SP-03', label: 'Confirmation', statuses: [
    { key: 'ORDER_CONFIRMATION_SEND', label: 'Order Confirmation Send', optional: false },
  ] },
  { id: 'SP-04', label: 'Order', statuses: [
    { key: 'ORDER_CREATED', label: 'Order Created', optional: false },
    { key: 'PRE_PAYMENT_INVOICED', label: 'Pre-Payment Invoiced', optional: false },
    { key: 'PRE_PAYMENT_DONE', label: 'Pre-Payment Done', optional: false },
  ] },
  { id: 'SP-05', label: 'Delivery', statuses: [
    { key: 'PCQ_DONE', label: 'PCQ Done', optional: false },
    { key: 'DELIVERY_READY', label: 'Delivery Ready', optional: false },
    { key: 'DELIVERY_IN_PROGRESS', label: 'Delivery in Progress', optional: false },
    { key: 'POST_EVALUATION', label: 'Post Evaluation', optional: false },
    { key: 'DELIVERY_INVOICEABLE', label: 'Delivery Invoiceable', optional: false },
  ] },
  { id: 'SP-06', label: 'Invoice', statuses: [
    { key: 'FULL_PAYMENT_INVOICED', label: 'Full Payment Invoiced', optional: false },
    { key: 'FULL_PAYMENT_DONE', label: 'Full Payment Done', optional: false },
  ] },
  { id: 'SP-07', label: 'Closeout', statuses: [
    { key: 'CERTIFICATES_SEND', label: 'Certificates Send', optional: false },
    { key: 'HANDOVER_TO_ACCT_MGMT', label: 'Handover to Acct Mgmt', optional: false },
    { key: 'DELIVERY_DONE', label: 'Delivery Done', optional: false },
  ] },
  { id: 'SP-08', label: 'Completion', statuses: [
    { key: 'COMPLETION_CHECK', label: 'Completion Check', optional: false },
    { key: 'ORDER_COMPLETED', label: 'Order Completed', optional: false },
  ] },
]
