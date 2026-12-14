import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  addDoc,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import { db } from './firebase';
import { ConfigSede, RegistroPonto, TipoPonto, Usuario } from '../types';

const COL_USUARIOS = 'ponto_usuarios';
const COL_REGISTROS = 'ponto_registros';
const DOC_SEDE = doc(db, 'ponto_config', 'sede');

// Coordenadas padrão iniciais de Manaus (ajustáveis no painel RH/Dev)
const SEDE_PADRAO: ConfigSede = {
  nome: 'CSOAM — Manaus',
  latitude: -3.1190275,
  longitude: -60.0217314,
  raioMetros: 150,
};

export async function garantirDadosIniciais(): Promise<void> {
  // Garante usuário inicial de teste: 0320 / 0313 - Augusta (dev)
  const augustaRef = doc(db, COL_USUARIOS, '0320');
  const augustaSnap = await getDoc(augustaRef);
  if (!augustaSnap.exists()) {
    await setDoc(augustaRef, {
      matricula: '0320',
      nome: 'Augusta',
      senha: '0313',
      perfil: 'dev',
      ativo: true,
      criadoEm: serverTimestamp(),
    });
  }

  // Garante configuração inicial da sede
  const sedeSnap = await getDoc(DOC_SEDE);
  if (!sedeSnap.exists()) {
    await setDoc(DOC_SEDE, SEDE_PADRAO);
  }
}

export async function autenticarUsuario(
  matricula: string,
  senha: string
): Promise<Usuario | null> {
  await garantirDadosIniciais();
  const userRef = doc(db, COL_USUARIOS, matricula.trim());
  const snap = await getDoc(userRef);
  if (!snap.exists()) return null;

  const data = snap.data() as Usuario;
  if (!data.ativo) return null;
  if (data.senha !== senha) return null;
  return data;
}

export async function obterConfigSede(): Promise<ConfigSede> {
  const snap = await getDoc(DOC_SEDE);
  if (!snap.exists()) return SEDE_PADRAO;
  return snap.data() as ConfigSede;
}

export async function salvarConfigSede(config: ConfigSede): Promise<void> {
  await setDoc(DOC_SEDE, config);
}

export async function registrarPonto(params: {
  matricula: string;
  nome: string;
  tipo: TipoPonto;
  latitude: number;
  longitude: number;
  distanciaMetros: number;
  dentroDoRaio: boolean;
}): Promise<void> {
  await addDoc(collection(db, COL_REGISTROS), {
    ...params,
    dataHora: serverTimestamp(),
  });
}

function mapRegistro(id: string, data: Record<string, unknown>): RegistroPonto {
  const ts = data.dataHora as Timestamp | undefined;
  return {
    id,
    matricula: String(data.matricula ?? ''),
    nome: String(data.nome ?? ''),
    tipo: (data.tipo as TipoPonto) ?? 'entrada',
    dataHora: ts ? ts.toDate() : new Date(),
    latitude: Number(data.latitude ?? 0),
    longitude: Number(data.longitude ?? 0),
    distanciaMetros: Number(data.distanciaMetros ?? 0),
    dentroDoRaio: Boolean(data.dentroDoRaio),
  };
}

export async function listarPontosUsuario(
  matricula: string,
  limite = 50
): Promise<RegistroPonto[]> {
  const q = query(
    collection(db, COL_REGISTROS),
    where('matricula', '==', matricula),
    orderBy('dataHora', 'desc'),
    limit(limite)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => mapRegistro(d.id, d.data()));
}

export async function listarTodosPontos(limite = 200): Promise<RegistroPonto[]> {
  const q = query(
    collection(db, COL_REGISTROS),
    orderBy('dataHora', 'desc'),
    limit(limite)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => mapRegistro(d.id, d.data()));
}

export async function listarUsuarios(): Promise<Usuario[]> {
  const snap = await getDocs(collection(db, COL_USUARIOS));
  return snap.docs.map((d) => d.data() as Usuario);
}

export async function salvarUsuario(usuario: Usuario): Promise<void> {
  await setDoc(doc(db, COL_USUARIOS, usuario.matricula.trim()), {
    ...usuario,
    matricula: usuario.matricula.trim(),
    criadoEm: serverTimestamp(),
  });
}

export async function alternarStatusUsuario(
  matricula: string,
  ativo: boolean
): Promise<void> {
  await updateDoc(doc(db, COL_USUARIOS, matricula), { ativo });
}
