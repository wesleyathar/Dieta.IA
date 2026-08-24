# 🍽️ Prato Macro - MVP de Produção

O **Prato Macro** é um aplicativo PWA mobile-first inteligente para registro, auditoria e acompanhamento de macronutrientes e calorias de refeições a partir de fotos.

---

## 💡 Princípio e Decisão de Arquitetura

> **A inteligência artificial NÃO é a fonte nutricional final.**

1. **Gemini Vision (IA Visual):** Atua exclusivamente como analisador visual de alimentos visíveis, modo de preparo e estimativa de porção em gramas com índice de confiança, utilizando **Structured Outputs (JSON Schema)** estrito. A IA é proibida de calcular calorias ou alucinar óleos e temperos invisíveis.
2. **PostgreSQL & TACO (Motor Determinístico):** O backend realiza o *matching* canônico dos itens com a tabela nutricional local da **TACO (Tabela Brasileira de Composição de Alimentos)** e calcula os macronutrientes e calorias de forma 100% auditável por porção.
3. **Auditoria & Correção pelo Usuário:** Na tela de resultado, o usuário pode ajustar os gramas, excluir itens, adicionar alimentos manuais da TACO e acrescentar ingredientes invisíveis (como fios de azeite, manteiga, molhos e açúcar).

---

## 🛠️ Stack Tecnológica

- **Frontend & App:** Next.js 15 (App Router), TypeScript, Tailwind CSS, Lucide Icons, PWA (Progressive Web App).
- **Backend & Database:** Supabase (PostgreSQL, Supabase Auth, Storage para fotos, Row Level Security).
- **IA de Visão:** Google Gemini API (`@google/generative-ai`) com JSON Schema estruturado.
- **Validação:** Zod.
- **Testes Unitários:** Vitest.
- **Integração WhatsApp:** Adapter desacoplado para Meta WhatsApp Cloud API.

---

## 🚀 Como Rodar o Projeto Localmente

### 1. Pré-requisitos
- Node.js 18+ (recomendado Node 20 ou 22)
- npm ou pnpm
- Conta gratuita no [Supabase](https://supabase.com)
- Chave de API gratuita no [Google AI Studio](https://aistudio.google.com)

### 2. Instalação das dependências
```bash
npm install
```

### 3. Configuração das Variáveis de Ambiente
Copie o arquivo de exemplo:
```bash
cp .env.example .env.local
```
Preencha as variáveis em `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua-anon-key
SUPABASE_SERVICE_ROLE_KEY=sua-service-role-key
GEMINI_API_KEY=sua-gemini-api-key
GEMINI_MODEL=gemini-1.5-flash
CRON_SECRET=seu-segredo-cron
```

### 4. Executar Migrations e Seed no Supabase
No painel do seu projeto Supabase, acesse o **SQL Editor** e execute na ordem:
1. `supabase/migrations/20260823000000_initial_schema.sql` (Cria as tabelas `profiles`, `foods`, `meals`, `meal_items`, `food_corrections`, triggers, índices e políticas de RLS).
2. `supabase/seeds/20260823000001_taco_initial_foods.sql` (Insere 23 alimentos essenciais brasileiros da TACO com aliases e perfis nutricionais).

### 5. Executar os Testes Unitários
Para validar as regras de cálculo e priorização de gramas:
```bash
npm run test
```

### 6. Iniciar o Servidor de Desenvolvimento
```bash
npm run dev
```
Acesse no navegador: `http://localhost:3000`

---

## 📊 Regras de Cálculo Nutricional

- **Gramatura Utilizada (`used_grams`):**
  - Prioriza `corrected_grams` quando informado ou ajustado pelo usuário (> 0).
  - Caso contrário, utiliza o `estimated_grams` detectado pela IA.
- **Cálculo da Porção:**
  $$\text{macro\_porcao} = \frac{\text{macro\_por\_100g} \times \text{used\_grams}}{100}$$
- **Recálculo Server-Side:** Todos os totais de calorias, proteínas, carboidratos e gorduras são calculados e validados no backend.

---

## 📥 Como Importar o Restante da Tabela TACO

A tabela `foods` foi projetada para receber a versão integral da TACO (4ª edição com ~600 alimentos) ou a base USDA como fallback:

1. As colunas suportadas são:
   - `source`: `'TACO'`, `'USDA'` ou `'CUSTOM'`
   - `external_id`: Código oficial do alimento (ex: `'TACO_590'`)
   - `canonical_name`: Nome canônico (ex: `'Arroz, tipo 1, cozido'`)
   - `aliases`: Array de termos populares e variações (ex: `ARRAY['arroz branco', 'arroz soltinho']`)
   - `food_state`: `'cru'`, `'cozido'`, `'grelhado'`, `'assado'`, `'frito'`
   - `kcal_per_100g`, `protein_per_100g`, `carbs_per_100g`, `fat_per_100g`, `fiber_per_100g`

2. Para inserir novos lotes, basta executar comandos SQL no formato:
   ```sql
   insert into public.foods (source, external_id, canonical_name, aliases, food_state, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, fiber_per_100g)
   values ('TACO', 'TACO_024', 'Peito de peru defumado', array['peito de peru', 'blanquet'], 'fatiado', 104, 21.0, 1.2, 1.6, 0.0)
   on conflict (source, external_id) do nothing;
   ```

---

## 💬 Integração WhatsApp Cloud API (Adapter Desacoplado)

O aplicativo conta com uma API desacoplada em `/api/whatsapp/webhook`.

- **Modo Seguro / Sem Credenciais:** O sistema roda normalmente sem nenhuma credencial da Meta configurada, retornando status `disabled` sem quebrar o app.
- **Para habilitar o envio por WhatsApp:**
  1. Adicione ao `.env`:
     ```env
     META_WHATSAPP_TOKEN=seu_access_token_da_meta
     META_PHONE_NUMBER_ID=seu_phone_number_id
     META_VERIFY_TOKEN=seu_token_secreto_de_verificacao
     ```
  2. Cadastre a URL do webhook no painel Meta Developers: `https://seu-dominio.com/api/whatsapp/webhook`
  3. O webhook utiliza o **mesmo motor central** do PWA (`processAndAnalyzeMeal`), garantindo paridade total entre o app web e o WhatsApp.

---

## 🧹 Job de Limpeza e Retenção de Fotos (7 Dias)

Para garantir privacidade e economia de armazenamento, fotos com mais de 7 dias podem ser limpas via chamada ao endpoint CRON:
```bash
curl -X POST https://seu-dominio.com/api/cron/cleanup-images \
  -H "Authorization: Bearer seu-segredo-cron"
```
