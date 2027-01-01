export interface BankCard {
  id: string;
  name: string;
  card_number: string;
  created_at: string;
  updated_at: string;
}

export interface CardPayload {
  name: string;
  card_number: string;
}
