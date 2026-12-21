# Nossos Rolês: evolução

Diário do projeto. Se uma conversa se perder, comece por aqui.

- **App:** https://rasqh.github.io/nossos-roles/ (um arquivo só, `index.html`)
- **Banco, login e fotos:** Supabase, projeto `nossos-roles`
- **Versão:** 0.5 beta

## 15/12/2026

| Entrou | Observação |
|---|---|
| Feed | Fotos e vídeos (até 50 MB cada), legenda, curtidas, comentários, carrossel com o nome do rolê em cada foto |
| Edição de rolês | Mudar o lugar refaz a posição no mapa |
| Mural | Livre: vocês pregam o que quiserem, com ou sem rolê |
| Lembranças | Objeto (foto, áudio, desenho, texto, link), promessa de bar (volta para cobrar) e cápsula (trancada até a data) |
| Descobrir | Lê as agendas de MIS, Cinemateca, Cultura Artística, Museu do Futebol e CCSP. Guarda por 6 horas |
| A gente segue | Feiras e festivais que saem no Instagram, com próxima data |
| Importar do Maps | Lê o arquivo do Google Takeout (opção Salvos) no próprio aparelho. Testado com um arquivo real. Separa pelo nome: prováveis rolês, em dúvida, trabalho e serviços |
| Temas | Só a galeria, com 370 paletas do projeto tinted-theming (licença MIT) |
| Preencher pelo link | TikTok e Instagram: lê a legenda e, se faltar lugar ou data, analisa o vídeo |

## 16/12/2026

| Entrou | Observação |
|---|---|
| Mapa que acende | Na aba Mapa, opção Luzes. 96 distritos de SP e 38 cidades vizinhas. Vale primeiro o bairro escrito no rolê, depois a posição |
| Modo sem energia | Na aba Sorteio. Uma opção só: perto, barata e pouco cansativa. Se recusar, pizza |
| Dia livre | Na Agenda. Cada um marca manhã, tarde ou noite. Quando bate, o app mostra o que cabe no dia |
| Emenda | Liga rolês que dão para fazer juntos, até 2,5 km. Funciona sem data: quando um é marcado, o outro vai junto |
| Plano B | Uma reserva para cada rolê, com troca em um toque |
| Preencher pelo link | Chave configurada e testada com um TikTok real |
| Modo demonstração | Link com `?demo` no fim, ou o botão na tela de entrada. Casal inventado, tudo em memória, sem conexão com o Supabase |
| Convite surpresa | Na Agenda ou dentro de um rolê "Quero ir". Um presente flutua em todas as abas: quem recebe vê um pop-up com dia, hora e dica; quem criou vê o plano organizado. O lugar fica trancado no banco até a hora escolhida |
| Gastos | Aba própria, sem ligação com os rolês: total do mês, por categoria e últimos 6 meses. O sorteio foi para dentro do Descobrir |
| Avisos no celular | Função `avisar`, relógio `avisos-roles` a cada 5 minutos e tabela `aparelhos`. Chaves e registro de envios no esquema `interno`, que o app não lê. Confirmado no Android |
| Retrospectiva | Do mês ou do ano, em telas cheias. Abre pelo Mural e por um botão na Lista entre 10/12 e 15/01. O resumo final vira imagem, sem os gastos. Sem trilha sonora por enquanto |
| Neste dia | Cartão na Lista e no Feed com o que aconteceu há 1, 3 e 6 meses e há cada ano |
| Câmera na hora | Tirar foto e Filmar, no Mural e no Feed, só no celular |
| Vídeo menor | Até 1280 px, no próprio aparelho, com a biblioteca Mediabunny em `lib/`. Se não der, sobe o original quando couber em 50 MB. O local gravado pela câmera é removido dos vídeos convertidos |
| Outros casais | No ar desde 16/12/2026: migração `um_espaco_por_casal`, funções `entrar` e `ler-link` publicadas. Cópia de antes da mudança em `interno.copia_*`. Cada linha ganha `casal_id`, e uma regra restritiva por cima das outras separa tudo. Entrada só por convite: o admin cria o do casal, e cada casal chama o par. Quem já tem conta vincula com um código. Espaço: 720 MB para o primeiro casal e 200 MB divididos entre os outros, até 60 cada. Leituras: os outros gastam juntos até 20 dos 100 créditos. Termos em `termos.html` |
| Instalar no celular | `manifest.json`, `sw.js` e `icones/`. Abre em tela cheia e mesmo com internet ruim. No Android, recebe posts compartilhados do TikTok e do Instagram. A demonstração instala como outro app (`manifest-demo.json`) |
| Rotas | Um botão só em cada rolê, que abre no Google Maps, Waze, Moovit ou Uber. O app não mostra mais previsão de tempo; a distância serve só para ordenar e filtrar |

## Decisões

- Só duas pessoas usam. O cadastro de novos usuários fica desligado no Supabase.
- O Sesc bloqueia leitura automática, então o app só abre o site dele. O bloqueio não é contornado.
- O IMS ficou de fora do Descobrir porque a agenda não diz a cidade.
- A chave do Supadata fica no segredo `SUPADATA_API_KEY` das Edge Functions. Nunca neste repositório, que é público.

- Para mostrar o app, usar a demonstração. Nunca criar conta para outra pessoa: hoje, quem está logado vê e edita tudo.
- O `sw.js` guarda só a casca do app. Dados, fotos e login nunca passam por ele. Se a casca mudar de formato, trocar `roles-1` por `roles-2`.
- Toda função nova precisa aparecer também na demonstração (`demoSB`).
- Moovit e Waze não dão tempo de viagem para apps pequenos. Para tempos reais de transporte público, o caminho é a Routes API do Google.
- O Mural não espelha mais a Lista. Uma foto de um dia legal vale tanto quanto a de um rolê.
- O mapa acende em vez de raspar. A versão raspadinha foi descartada.
- Na emenda, o que importa é a distância, não a data. Muitos rolês, como cafés, nunca têm data.
- Supadata: 100 créditos grátis por mês. Legenda gasta 1, vídeo gasta 5 por minuto. Quando acaba, só bloqueia.
- Cápsulas e promessas ficam trancadas no banco: antes da data, o app não consegue ler o texto nem o arquivo, nem de quem guardou.

## O que falta


## Para refazer o banco

Estes comandos já foram rodados. Ficam aqui só como cópia.

```sql
-- Nossos Rolês: permite vários arquivos por post (carrossel).
-- Só acrescenta uma coluna. Não apaga nem altera nada que já existe.
alter table public.posts add column if not exists midias jsonb;
notify pgrst, 'reload schema';

-- Nossos Rolês: lista "A gente segue" (feiras, festivais e lugares que vocês acompanham).
-- Cria uma tabela nova. Não apaga nem altera nada que já existe.
create table if not exists public.radar (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  autor text,
  nome text not null,
  tipo text not null default 'feira',
  quando text,
  lugar text,
  bairro text,
  insta text,
  proxima date,
  horario text
);
alter table public.radar enable row level security;
drop policy if exists "radar casal" on public.radar;
create policy "radar casal" on public.radar for all to authenticated using (true) with check (true);
revoke all on public.radar from anon;
grant select, insert, update, delete on public.radar to authenticated;
do $$ begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'radar') then
    alter publication supabase_realtime add table public.radar;
  end if;
end $$;
notify pgrst, 'reload schema';

-- Nossos Rolês: Lembranças (objeto, promessa de bar e cápsula).
-- Cria uma tabela e um espaço de arquivos novos. Não apaga nem altera nada que já existe.
create table public.lembrancas (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  user_id uuid not null default auth.uid(),
  autor text,
  tipo text not null default 'objeto' check (tipo in ('objeto', 'promessa', 'capsula')),
  texto text check (length(texto) <= 2000),
  midia text check (midia in ('foto', 'video', 'audio')),
  path text unique,
  link text,
  dia date,
  rolezinho_id uuid references public.rolezinhos (id) on delete set null,
  abre_em date,
  status text not null default 'guardada' check (status in ('guardada', 'aberta', 'cumprida', 'papo')),
  check (tipo = 'objeto' or abre_em is not null),
  check ((midia is null) = (path is null))
);

create function public.hoje_sp() returns date language sql stable set search_path = '' as
  $$ select (now() at time zone 'America/Sao_Paulo')::date $$;

alter table public.lembrancas enable row level security;
-- antes da data, ninguém lê: nem quem guardou
create policy "lem le" on public.lembrancas for select to authenticated using (abre_em is null or abre_em <= public.hoje_sp());
create policy "lem cria" on public.lembrancas for insert to authenticated with check (user_id = auth.uid());
create policy "lem muda" on public.lembrancas for update to authenticated using (true) with check (true);
revoke all on public.lembrancas from anon, authenticated;
grant select, insert on public.lembrancas to authenticated;
grant update (status) on public.lembrancas to authenticated;

-- o que o app pode saber do que está trancado: só o tipo, quem guardou e quando abre
create function public.lembrancas_trancadas() returns table (id uuid, tipo text, autor text, abre_em date, created_at timestamptz, minha boolean)
language sql stable security definer set search_path = '' as
  $$ select l.id, l.tipo, l.autor, l.abre_em, l.created_at, l.user_id = auth.uid() from public.lembrancas l where l.abre_em > public.hoje_sp() order by l.abre_em $$;

create function public.lembranca_trancada(arquivo text) returns boolean
language sql stable security definer set search_path = '' as
  $$ select exists (select 1 from public.lembrancas l where l.path = arquivo and l.abre_em > public.hoje_sp()) $$;

-- cada um só apaga o que guardou, mesmo trancado. Devolve o arquivo para o app limpar
create function public.apagar_lembranca(qual uuid) returns text
language sql volatile security definer set search_path = '' as
  $$ delete from public.lembrancas where id = qual and user_id = auth.uid() returning path $$;

-- promessa vencida pode ser cobrada de novo mais para a frente
create function public.adiar_lembranca(qual uuid, para date) returns boolean
language sql volatile security definer set search_path = '' as
  $$ with x as (update public.lembrancas set abre_em = para where id = qual and tipo = 'promessa' and status = 'guardada' and abre_em <= public.hoje_sp() and para > public.hoje_sp() returning 1) select exists (select 1 from x) $$;

revoke execute on function public.hoje_sp(), public.lembrancas_trancadas(), public.lembranca_trancada(text), public.apagar_lembranca(uuid), public.adiar_lembranca(uuid, date) from public, anon;
grant execute on function public.hoje_sp(), public.lembrancas_trancadas(), public.lembranca_trancada(text), public.apagar_lembranca(uuid), public.adiar_lembranca(uuid, date) to authenticated;

insert into storage.buckets (id, name, public, file_size_limit) values ('lembrancas', 'lembrancas', false, 52428800);
create policy "lem arq le" on storage.objects for select to authenticated using (bucket_id = 'lembrancas' and not public.lembranca_trancada(name));
create policy "lem arq sobe" on storage.objects for insert to authenticated with check (bucket_id = 'lembrancas' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "lem arq apaga" on storage.objects for delete to authenticated using (bucket_id = 'lembrancas' and (storage.foldername(name))[1] = auth.uid()::text);

alter publication supabase_realtime add table public.lembrancas;
notify pgrst, 'reload schema';

-- Nossos Rolês: Dia livre, Emenda e Plano B.
-- Cria uma tabela e acrescenta duas colunas. Não apaga nem altera nada que já existe.
create table public.livres (
  user_id uuid not null default auth.uid(),
  dia date not null,
  autor text,
  periodos text[] not null default '{m,t,n}' check (periodos <@ array['m', 't', 'n'] and cardinality(periodos) > 0),
  primary key (user_id, dia)
);
alter table public.livres enable row level security;
create policy "livres le" on public.livres for select to authenticated using (true);
create policy "livres cria" on public.livres for insert to authenticated with check (user_id = auth.uid());
create policy "livres muda" on public.livres for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "livres apaga" on public.livres for delete to authenticated using (user_id = auth.uid());
revoke all on public.livres from anon;
grant select, insert, update, delete on public.livres to authenticated;

alter table public.rolezinhos add column if not exists plano_b jsonb;
-- rolês emendados têm o mesmo grupo, com ou sem data
alter table public.rolezinhos add column if not exists grupo uuid;

alter publication supabase_realtime add table public.livres;
notify pgrst, 'reload schema';
```

```sql
-- Nossos Rolês, pacote 3: convite surpresa e gastos. Só cria coisas novas, não apaga nem altera nada que já existe.
create table public.surpresas (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  user_id uuid not null default auth.uid(),
  autor text,
  -- o que a outra pessoa pode saber antes
  dia date not null,
  horario text not null check (horario ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
  dica text check (length(dica) <= 300),
  revela_em timestamptz not null,
  resposta text check (resposta in ('topo', 'nao')),
  -- o segredo
  nome text not null check (length(nome) between 1 and 200),
  tipo text not null default 'workshop',
  place text, bairro text, link text,
  price text not null default '?' check (price in ('gratis', 'pago', '?')),
  price_val text, lat numeric, lng numeric,
  recado text check (length(recado) <= 1000),
  rolezinho_id uuid references public.rolezinhos (id) on delete set null,
  aberta_em timestamptz
);
alter table public.surpresas enable row level security;
-- quem organiza sempre vê. A outra pessoa só depois da hora marcada
create policy "surp le" on public.surpresas for select to authenticated using (user_id = auth.uid() or revela_em <= now());
create policy "surp cria" on public.surpresas for insert to authenticated with check (user_id = auth.uid());
create policy "surp muda" on public.surpresas for update to authenticated using (user_id = auth.uid() and aberta_em is null) with check (user_id = auth.uid());
create policy "surp apaga" on public.surpresas for delete to authenticated using (user_id = auth.uid());
revoke all on public.surpresas from anon, authenticated;
grant select, delete on public.surpresas to authenticated;
grant insert (autor, dia, horario, dica, revela_em, nome, tipo, place, bairro, link, price, price_val, lat, lng, recado, rolezinho_id) on public.surpresas to authenticated;
grant update (dia, horario, dica, revela_em, nome, tipo, place, bairro, link, price, price_val, lat, lng, recado, rolezinho_id) on public.surpresas to authenticated;

-- mudou o dia ou a hora, a resposta anterior não vale mais
create function public.surpresa_remarcada() returns trigger language plpgsql set search_path = '' as
  $$ begin if new.dia <> old.dia or new.horario <> old.horario then new.resposta := null; end if; return new; end $$;
create trigger surpresa_remarcada before update on public.surpresas for each row execute function public.surpresa_remarcada();

create function public.surpresas_lacradas() returns table (id uuid, autor text, dia date, horario text, dica text, revela_em timestamptz, resposta text)
language sql stable security definer set search_path = '' as
  $$ select s.id, s.autor, s.dia, s.horario, s.dica, s.revela_em, s.resposta from public.surpresas s where s.user_id <> auth.uid() and s.revela_em > now() order by s.dia $$;

create function public.responder_surpresa(qual uuid, r text) returns boolean
language sql volatile security definer set search_path = '' as
  $$ with x as (update public.surpresas set resposta = r where id = qual and user_id <> auth.uid() and aberta_em is null and r in ('topo', 'nao') returning 1) select exists (select 1 from x) $$;

-- abrir coloca o rolê na lista dos dois, uma vez só. Passado o dia, quem organizou também pode
create function public.abrir_surpresa(qual uuid) returns uuid
language plpgsql volatile security definer set search_path = '' as $$
declare s public.surpresas; r uuid;
begin
  update public.surpresas set aberta_em = now() where id = qual and aberta_em is null and revela_em <= now()
    and auth.uid() is not null and (user_id <> auth.uid() or dia < public.hoje_sp()) returning * into s;
  if s.id is null then return null; end if;
  update public.rolezinhos set status = 'combinado', data = s.dia, horario = s.horario where id = s.rolezinho_id returning id into r;
  if r is null then
    insert into public.rolezinhos (created_by, autor, name, type, status, data, horario, place, bairro, price, price_val, link, lat, lng)
    values (s.user_id, s.autor, s.nome, s.tipo, 'combinado', s.dia, s.horario, s.place, s.bairro, s.price, s.price_val, s.link, s.lat, s.lng) returning id into r;
    update public.surpresas set rolezinho_id = r where id = s.id;
  end if;
  return r;
end $$;

revoke execute on function public.surpresa_remarcada(), public.surpresas_lacradas(), public.responder_surpresa(uuid, text), public.abrir_surpresa(uuid) from public, anon;
grant execute on function public.surpresas_lacradas(), public.responder_surpresa(uuid, text), public.abrir_surpresa(uuid) to authenticated;

create table public.gastos (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  user_id uuid not null default auth.uid(),
  autor text,
  rolezinho_id uuid references public.rolezinhos (id) on delete set null,
  dia date not null,
  centavos integer not null check (centavos between 1 and 100000000),
  descricao text check (length(descricao) <= 200),
  pago_por text -- vazio quer dizer que dividiram
);
alter table public.gastos enable row level security;
create policy "gastos le" on public.gastos for select to authenticated using (true);
create policy "gastos cria" on public.gastos for insert to authenticated with check (user_id = auth.uid());
create policy "gastos apaga" on public.gastos for delete to authenticated using (true);
revoke all on public.gastos from anon, authenticated;
grant select, insert, delete on public.gastos to authenticated;

alter publication supabase_realtime add table public.surpresas, public.gastos;
notify pgrst, 'reload schema';
```

## Função `ler-link` (Supabase, Edge Functions)

```ts
// Nossos Rolês: lê a legenda de um post do TikTok ou Instagram e, se precisar, analisa o vídeo.
// A chave do Supadata fica no segredo SUPADATA_API_KEY, nunca no app.
const API = 'https://api.supadata.ai/v1';
const CORS = {
  'Access-Control-Allow-Origin': 'https://rasqh.github.io',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });

const ESQUEMA = {
  type: 'object',
  properties: {
    nome: { type: 'string', description: 'Nome do lugar ou do evento, curto, sem adjetivos' },
    tipo: { type: 'string', enum: ['show', 'feira', 'exposicao', 'cinema', 'teatro', 'cafe', 'bar', 'parque', 'caminhada', 'sebo', 'brecho', 'workshop'] },
    data: { type: 'string', description: 'Primeiro dia, AAAA-MM-DD. Vazio se for um lugar sempre aberto ou se não disser' },
    ate: { type: 'string', description: 'Último dia, AAAA-MM-DD, se disser' },
    horario: { type: 'string' },
    endereco: { type: 'string', description: 'Rua e número, ou o nome do local' },
    bairro: { type: 'string' },
    preco: { type: 'string', enum: ['gratis', 'pago', '?'] },
    preco_val: { type: 'string', description: 'Só o número do menor preço em reais' },
  },
  required: ['nome'],
};

function linkValido(s: unknown): URL | null {
  try {
    const u = new URL(String(s));
    const ok = u.protocol === 'https:' && /^((www|m|vm|vt)\.)?tiktok\.com$|^(www\.)?instagram\.com$/.test(u.hostname);
    return ok ? u : null;
  } catch { return null; }
}

async function limpar(u: URL): Promise<string | null> {
  // links curtos do TikTok apontam para o vídeo
  for (let i = 0; i < 3 && (/^(vm|vt)\./.test(u.hostname) || u.pathname.startsWith('/t/')); i++) {
    const r = await fetch(u, { redirect: 'manual' });
    await r.body?.cancel();
    const p = linkValido(new URL(r.headers.get('location') ?? '', u));
    if (!p || p.href === u.href) return null;
    u = p;
  }
  return u.origin + u.pathname;
}

async function supadata(caminho: string, chave: string, body?: unknown) {
  const r = await fetch(API + caminho, {
    method: body ? 'POST' : 'GET',
    headers: { 'x-api-key': chave, ...(body ? { 'Content-Type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const j = await r.json().catch(() => ({}));
  return { ok: r.ok, codigo: String(j.error ?? r.status), acabou: !!j.upgradeUrl, j };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ erro: 'metodo' }, 405);

  // só quem está logado no app
  const quem = await fetch(Deno.env.get('SUPABASE_URL') + '/auth/v1/user', {
    headers: { Authorization: req.headers.get('Authorization') ?? '', apikey: req.headers.get('apikey') ?? Deno.env.get('SUPABASE_ANON_KEY') ?? '' },
  });
  await quem.body?.cancel();
  if (!quem.ok) return json({ erro: 'login' }, 401);

  const chave = Deno.env.get('SUPADATA_API_KEY');
  if (!chave) return json({ erro: 'chave' });
  const p = await req.json().catch(() => ({}));
  const falha = (r: { codigo: string; acabou: boolean }) =>
    json({ erro: r.codigo === 'unauthorized' ? 'chave' : r.acabou || r.codigo === 'upgrade-required' ? 'creditos' : r.codigo === 'limit-exceeded' ? 'espera' : r.codigo === 'not-found' || r.codigo === 'forbidden' ? 'privado' : 'falha' });

  try {
    if (p.job) {
      if (!/^[\w-]{6,80}$/.test(String(p.job))) return json({ erro: 'link' });
      const r = await supadata('/extract/' + p.job, chave);
      if (!r.ok) return falha(r);
      if (r.j.status === 'failed') return json({ erro: 'falha' });
      return json(r.j.status === 'completed' ? { pronto: true, dados: r.j.data ?? {} } : { pronto: false });
    }
    const u = linkValido(p.url);
    const url = u && await limpar(u);
    if (!url) return json({ erro: 'link' });
    if (p.video) {
      const hoje = new Date(Date.now() - 3 * 36e5).toISOString().slice(0, 10);
      const r = await supadata('/extract', chave, {
        url, schema: ESQUEMA,
        prompt: 'Vídeo em português com dica de passeio em São Paulo, Brasil. Use a fala e também os textos e placas que aparecem na imagem. Hoje é ' + hoje + '. Não invente: deixe vazio o que o vídeo não disser.',
      });
      return r.ok && r.j.jobId ? json({ job: r.j.jobId }) : falha(r);
    }
    const r = await supadata('/metadata?url=' + encodeURIComponent(url), chave);
    if (!r.ok) return falha(r);
    return json({ legenda: [r.j.title, r.j.description].filter((x, i, a) => x && a.indexOf(x) === i).join('\n').slice(0, 6000), tipo: r.j.type });
  } catch (e) {
    console.error(e);
    return json({ erro: 'falha' });
  }
});
```


Senha nova por código (16/12/2026): migração `senha_nova_por_codigo` e ação `senha` na função `entrar`. O admin gera o código em Conta; vale 1 dia, uma vez, só com o e-mail da conta, e desconecta os aparelhos antigos. Cópia das fotos: botão em Conta monta um zip no próprio aparelho, em partes de até 150 MB, sem as cápsulas trancadas.

Gostos (16/12/2026): migração `gostos_do_casal`, tabela `gostos` (uma linha por pessoa, com Sim, Não e texto livre). Lista `GOS` e função `pesos()` no `index.html`: Sim vale 2, Não vale -3, e o histórico (salvos, notas, dispensados) vai de -2,5 a 2,5. O Descobrir separa em A cara de vocês, Também está rolando e o que foge do gosto, que fica guardado atrás de um botão. O Pedir ao Claude tem estrutura fixa e recheio dos gostos.

Senha por e-mail: ligada em 16/12/2026 (`EMAILOK=true`). O Supabase envia pelo Gmail do app, com código de 8 números que vale 1 hora. O gerador de código em Perfil só aparece com `EMAILOK=false`. Na base dos amigos vem desligada.

Convidar outro casal: só o primeiro casal (migração `convite_so_primeiro_casal`). Para os outros, o botão aparece desligado, com Em breve.

Perfil, agendas e recados (16/12/2026): migração `perfil_agendas_recados`. Foto e apelido em `membros`; o nome segue assinando os dados. Tabela `agendas` lida pela função `ler-agenda` (schema.org, calendário do WordPress e .ics; respeita robots.txt, 30 testes por dia, 5 por casal, relida a cada 6 h). Tabela `recados`: só o primeiro casal lê, em Caixa de entrada. Ajuda no ? de cada parte: textos em `AJ`, no `index.html`.

Faça a sua versão (16/12/2026): `faca-o-seu.html` é o passo a passo e `nossos-roles-base.zip` é a base para os amigos copiarem, com banco vazio e sem endereço, chave ou dado nosso. Licença PolyForm Noncommercial: pode copiar e mudar, não pode vender. A base é gerada a partir dos arquivos do app: ao mudar o app, gerar de novo.

Caderno em branco e porteiro (16/12/2026): migração `porteiro_copia_e_caderno_em_branco`. Os dados de teste foram para `interno.teste_*` e os arquivos seguem no armazenamento. `rolezinhos.distrito` diz onde a vila acende. Boas-vindas em `membros.boas_vindas`. `bloqueados` guarda quem perdeu acesso (sai de `membros`). `casais_ver`, `casal_mudar` e `convite_cancelar` só para o primeiro casal. `meu_uso` alimenta as barras e o aviso de 85%. `trazer_copia` importa o zip de Baixar uma cópia de tudo, sempre no casal de quem está logado.

Mundo (16/12/2026): sem migração. `rolezinhos.city` guarda `Nome, UF ou país|lat,lng`; `Grande SP` quer dizer em casa. Luzes tem dois mapas: São Paulo por distrito e Mundo por cidade (países do world-atlas, baixados só ao abrir; aproximar São Paulo mostra os distritos). A Baixada por bairro foi testada e retirada. A janela da versão só abre para o primeiro casal; na base dos amigos fica desligada (`NOVIDADES=false`).

Leva da call (17/12/2026), migração `festivais_e_escolha_de_agendas`: `rolezinhos.data_fim`, `radar.fim`, `casais.agendas_fora` e a função `agendas_escolher`.
- Agenda só mostra `combinado` com dia e hora, ou `fui`. Horário é `HH:MM` ou `HH:MM às HH:MM`; texto antigo é lido por `horas()`.
- O + abre Novo achado (quero ir) e Novo rolê (combinado). Post com vários 📍 vira lista; em Dicas de um post, vira guia em Lugares.
- Descobrir tem Eventos e Lugares. Lugares lê `lugares.json`, gerado do OpenStreetMap em 17/12/2026. Para renovar: consultar o Overpass, filtrar e trocar o arquivo.
- Sininho na Lista reúne os avisos (`avisosL`). Só o pedido de apagar tudo continua à vista.
- Doze temas em `TEMAS`, com `temaVars` pintando tudo. Saíram as 370 paletas. Tema antigo volta ao original.
- Vídeo: até 1280 px e 2,5 Mbps, cerca de 19 MB por minuto; teto de 50 MB por arquivo e uns 11 minutos.
- Testado e não dá: ler o texto de dentro das fotos de um carrossel; agendas de Ticket Sports, Shotgun, Meetup e AllEvents.
- Em aberto: perfil de Vela.

Segunda leva da call (17/12/2026), migração `match_de_lugares`: tabela `paqueras` (uma linha por pessoa e lugar).
- Sininho: cada aviso tem chave (`avisosL`). Lidos em `nr-lidos`; dispensados em `nr-fora` e em `user_metadata.fora`, para valer nos dois aparelhos da pessoa.
- Lista: Selecionar apaga vários (`msApaga`).
- Texto das fotos: Tesseract no aparelho, com a foto em negativo do canal mínimo (`lerFoto`). `ler-link` devolve `fotos` e repassa uma foto quando o navegador não consegue buscar.
- Perfis: linhas de `radar` com `tipo='perfil'`. O app mostra o mural oficial (embed) do TikTok e do Instagram. O robots.txt do TikTok não permite robô nesse mural, então não há leitura automática.
- Lugares: mapa com cartões por cima e Deslizar a dois, com match.
- Doze temas novos, cada um com letra, forma e textura. `HERDA` leva quem usava um tema anterior ao mais parecido.

- Deslizar a dois: escolher uma ou várias categorias (vêm misturadas), Pular, ver fotos no Maps, rever os dispensados e começar do zero.
- Mapa de Lugares mais leve: cartão de uma linha, busca, filtros e pontos menores. Tocar no cartão abre os detalhes.

- Dispensar, entre Quero ir e Não curto: tira da frente o evento que só não dá no dia, sem contar contra o gosto. Dispensados separa os dois.

- **Regra da casa: celular primeiro.** O app é mais usado no telefone. Toda tela nova é desenhada e conferida em 360 e 390 px, nos 12 temas, antes de olhar no PC (pedido da Verônica).
- Visual de celular: cabeçalho em uma linha, letras de título menores por tema, cartões mais baixos, campos com 16 px (o iPhone não dá zoom), mapa que mede o espaço que sobra.
- Etiquetas com a mesma altura, letra e borda. Câmera num botão só, Galeria com ícone.
- Dispensar em tudo, inclusive lugares. No cartão pequeno do mapa, o × dispensa.
- Ver a demo, em Configurações, com o tema de quem abriu. Na folha de temas, o tema em uso não vaza mais para as amostras.

- Versão mobile, em Configurações no PC: o app num celular ao lado da versão de PC, em três tamanhos, com os dados de verdade ou a demo. Só aparece para o primeiro casal.

- Sorveteria como tipo próprio (e nos Lugares). O nome sugere o tipo: Soft, Gelato, Açaí viram sorveteria; Horto vira parque.
- Sobre o lugar: uma frase em cada achado, para saber qual é qual. Vem da legenda do post, do OpenStreetMap ou da Wikipédia; sem achar, oferece pesquisar no Google. Nos achados antigos, o botão Buscar descrição.
- Selecionar no Feed e no Mural, para apagar vários de uma vez. Cada um apaga o que postou.

- Lista: deslizar o cartão (direita Já fui, esquerda tira, os dois com Desfazer; tirar só apaga depois de 6 s). Lupa com busca (nome, bairro, descrição, sem acento) e Perto de mim, pela localização do celular.
- Abre na hora: a última carga fica guardada no aparelho e aparece antes do banco responder, inclusive sem sinal. Sair apaga a cópia.
- Sininho: "como foi?" logo depois do rolê (nota e foto) e faxina do que está salvo há 4 meses ou mais, com Tirar em dois toques.
- Mandar para alguém: ícone no detalhe do rolê. Vai só o cartão (nome, data, descrição, lugar e mapa), nada de notas, gastos ou quem salvou.
- Regra mantida: nada de botão novo à toa. Busca atrás de uma lupa, avisos pelo sininho, gestos no lugar de botões.

- Lista com abas Tudo, Eventos e Lugares (evento = tem dia ou é de agenda). Lembra a última aba.

Descartado por agora: Sesc nas sugestões e trilha sonora da retrospectiva.
