export type Risk = 'Baixo risco' | 'Risco moderado' | 'Alto risco' | 'Pendente';

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  unit: string;
  role: string;
};

export type Child = {
  id: string;
  name: string;
  birth: string;
  sex: string;
  guardian: string;
  phone: string;
  unit: string;
  school: string;
  city: string;
  notes: string;
};

export type Triage = {
  id: string;
  childId: string;
  date: string;
  weight: number;
  height: number;
  nutrition: string;
  social: string;
  notes: string;
  risk: Risk;
  professional: string;
  simulated: boolean;
};

export type Followup = {
  id: string;
  childId: string;
  triageId?: string;
  date: string;
  type: string;
  notes: string;
  nextDate: string;
  status: string;
};

export type Store = {
  children: Child[];
  triages: Triage[];
  followups: Followup[];
};

export type Route =
  | 'login'
  | 'dashboard'
  | 'criancas'
  | 'cadastro'
  | 'perfil-crianca'
  | 'nova-triagem'
  | 'resultado'
  | 'historico'
  | 'acompanhamento'
  | 'perfil-usuario';

export type Navigate = (page: Route, id?: string) => void;
