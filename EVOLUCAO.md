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
| Mural | Só o que já foi. A foto mais recente do rolê vira a capa |
| Descobrir | Lê as agendas de MIS, Cinemateca, Cultura Artística, Museu do Futebol e CCSP. Guarda por 6 horas |
| A gente segue | Feiras e festivais que saem no Instagram, com próxima data |
| Importar do Maps | Lê o arquivo do Google Takeout (opção Salvos) no próprio aparelho |
| Temas | 370 paletas do projeto tinted-theming (licença MIT) |
| Preencher pelo link | TikTok e Instagram: lê a legenda e, se faltar lugar ou data, analisa o vídeo |

## Decisões

- Só duas pessoas usam. O cadastro de novos usuários fica desligado no Supabase.
- O Sesc bloqueia leitura automática, então o app só abre o site dele. O bloqueio não é contornado.
- O IMS ficou de fora do Descobrir porque a agenda não diz a cidade.
- A chave do Supadata fica no segredo `SUPADATA_API_KEY` das Edge Functions. Nunca neste repositório, que é público.

## O que falta

- [ ] Testar a importação com um arquivo real do Takeout
- [ ] Sesc e casas de show nas sugestões do Descobrir
- [ ] Comprimir os vídeos antes de subir
- [ ] Tempos de deslocamento reais, e não por distância
- [ ] Instalar no celular como aplicativo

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
