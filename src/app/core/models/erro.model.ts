export interface CampoInvalido {
  campo: string;
  mensagem: string;
}

export interface ErroResponse {
  timestamp: string;
  status: number;
  erro: string;
  mensagem: string;
  caminho: string;
  codigo?: string;
  campos?: CampoInvalido[];
}