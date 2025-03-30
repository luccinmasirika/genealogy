export interface JwtPayload {
  sub?: string;
  email: string;
  did?: string;
  isTemporary?: boolean;
}