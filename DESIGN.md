# CSOAM Ponto — Documento de Design e Arquitetura

Este documento define a estrutura visual, os fluxos de usuário, as permissões e a arquitetura técnica do sistema **CSOAM Ponto** (Manaus - AM), servindo como guia único para o desenvolvimento.

---

## 1. Identidade Visual e Estilo (Design System)

Inspirado em interfaces modernas, limpas e acolhedoras (cards arredondados, hierarquia clara, foco mobile-first para o funcionário e painel organizado para o RH/Dev).

### Paleta de Cores (CSOAM Oficial)
* **Primária (`--forest`):** `#006C60` (botões principais, banners, cabeçalhos, destaques)
* **Secundária (`--lime`):** `#84A848` (acentos, bordas de destaque, indicadores positivos)
* **Fundo Geral (`--bg`):** `#F6F3EA` (tom creme/areia suave da CSOAM)
* **Superfície / Cards (`--paper`):** `#FFFDFB` com sombra suave (`inset 0 1px 0 #FFFFFF, 0 3px 0 #D9CFB8, 0 9px 16px #1F2A2817`) e cantos arredondados (`16px`)
* **Texto Principal (`--ink`):** `#1F2A28`
* **Texto Secundário (`--muted`):** `#5A6965`
* **Estados:**
  * Sucesso (Dentro do raio / Ponto registrado): `#006C60` / `#84A848` (fundo `#E8F5E9`)
  * Aviso (`--amber` - GPS impreciso / Atenção): `#C9A227` (fundo `#FEF3C7`)
  * Erro (`--red` - Fora do raio / Falha): `#B3261E` (fundo `#FEE2E2`)

### Tipografia e Componentes
* **Fonte:** `Inter` ou `Plus Jakarta Sans` (limpa e legível em telas pequenas).
* **Cards:** Sombra suave (`shadow-sm`), bordas arredondadas, espaçamento generoso.
* **Botão Principal de Ponto:** Grande, com ícone, feedback visual imediato e estado de carregamento durante a leitura do GPS.

---

## 2. Perfis de Acesso e Permissões

| Perfil | Código | O que pode fazer |
| :--- | :--- | :--- |
| **Desenvolvedora** | `dev` | Acesso total: vê todos os pontos, gerencia funcionários, edita configurações da cerca virtual (GPS/raio) e acessa ferramentas de diagnóstico. |
| **RH** | `rh` | Acesso administrativo: vê todos os pontos de todos os funcionários, gerencia cadastros, aprova/ajusta registros e exporta relatórios (CSV). |
| **Funcionário** | `funcionario` | Acesso restrito: bate o próprio ponto (com validação de GPS) e visualiza **apenas** o seu próprio histórico de pontos. |

### Usuário Inicial de Teste
* **Login (Matrícula):** `0320`
* **Senha:** `0313`
* **Nome:** `Augusta`
* **Perfil:** `dev`

---

## 3. Estrutura de Telas

### A. Tela de Login (`/login`)
* Topo suave com a identidade da CSOAM.
* Campos: **Matrícula / Login** (ex: `0320`) e **Senha**.
* Botão **Entrar** com feedback de erro claro.

### B. Tela Principal — Bater Ponto (`/ponto`) *(Todos os perfis)*
* **Cabeçalho:** Saudação (*"Olá, Augusta"*), data atual e botão de sair (e atalho para o Painel RH/Dev quando aplicável).
* **Relógio Digital:** Hora atual em tempo real (atualizada a cada segundo).
* **Card de Geolocalização (Cerca Virtual - CSOAM Manaus):**
  * Solicita permissão de GPS ao navegador (`navigator.geolocation`).
  * Exibe status visual: *"Dentro da área da CSOAM (X metros)"* ou *"Fora da área permitida (X metros)"*.
  * Botão para atualizar localização manualmente, se necessário.
* **Botão de Registrar Ponto:**
  * Sugere automaticamente o próximo tipo lógico do dia:
    1. `Entrada`
    2. `Saída Almoço`
    3. `Volta Almoço`
    4. `Saída`
  * Bloqueado se estiver fora do raio permitido (configurável pelo RH/Dev).
* **Registros de Hoje:** Lista em cards limpos mostrando os horários já batidos no dia.

### C. Meu Histórico (`/historico`) *(Todos os perfis)*
* Filtro por mês/semana.
* Lista dos dias com os horários de entrada, almoço e saída registrados pelo próprio usuário.

### D. Painel RH / Desenvolvedora (`/admin`) *(Apenas `rh` e `dev`)*
* **Resumo do Dia:** Cards com total de funcionários, quantos já bateram ponto hoje e registros recentes.
* **Tabela Geral de Pontos:** Filtro por funcionário e por data, mostrando matrícula, nome, tipo, horário, distância do ponto e botão de **Exportar CSV**.
* **Gestão de Funcionários:** Cadastrar novo funcionário (matrícula, nome, senha, perfil), ativar/desativar.
* **Configurações da CSOAM (Manaus):** Definir latitude, longitude e raio permitido (em metros) da clínica.

---

## 4. Arquitetura Firebase

* **Firebase Authentication:** Autenticação via e-mail interno mapeado da matrícula (ex: `0320@csoam.local`) ou validação direta integrada ao Firestore + Auth.
* **Cloud Firestore:**
  * `usuarios/{matricula}`: `{ nome, matricula, perfil, ativo, criadoEm }`
  * `registros_ponto/{id}`: `{ matricula, nome, tipo, dataHora (serverTimestamp), latitude, longitude, distanciaMetros }`
  * `configuracoes/sede`: `{ nome: "CSOAM - Manaus", latitude, longitude, raioMetros }`
* **Firebase Hosting:** Publicação com **HTTPS** obrigatório para funcionamento da Geolocation API nos celulares.
