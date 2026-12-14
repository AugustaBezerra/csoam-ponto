export type PerfilUsuario = 'dev' | 'rh' | 'funcionario';

export type TipoPonto = 'entrada' | 'almoco_ida' | 'almoco_volta' | 'saida';

export interface Usuario {
  matricula: string;
  nome: string;
  senha: string;
  perfil: PerfilUsuario;
  ativo: boolean;
  criadoEm?: unknown;
}

export interface RegistroPonto {
  id?: string;
  matricula: string;
  nome: string;
  tipo: TipoPonto;
  dataHora: Date;
  latitude: number;
  longitude: number;
  distanciaMetros: number;
  dentroDoRaio: boolean;
}

export interface ConfigSede {
  nome: string;
  latitude: number;
  longitude: number;
  raioMetros: number;
}
