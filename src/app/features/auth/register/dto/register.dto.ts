export interface RegisterDto {
  email: string;
  password?: string;
  nome_completo?: string;
  nome_fantasia?: string;
  cpf?: string;
  cnpj?: string;
  telefone?: string;
  cidade?: string;
  tipo_usuario: string; // PUBLICO, PRIVADO or BUSINESS
}
