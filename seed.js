require('dotenv').config();
const mongoose = require('mongoose');
const { User, Service, ExchangeRate } = require('./api/models');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/mepay';

// ===========================================================
// 200+ SERVIÇOS REAIS COM LOGOS VIA CLEARBIT
// ===========================================================
const services = [

  // ==========================================================
  // INTELIGÊNCIA ARTIFICIAL
  // ==========================================================
  {
    name: 'ChatGPT Plus', slug: 'chatgpt-plus', category: 'ai',
    description: 'GPT-4o com geração de imagens DALL-E 3, análise de dados, navegação web e plugins avançados.',
    color: '#10A37F', imageUrl: 'https://www.google.com/s2/favicons?domain=openai.com&sz=128',
    isFeatured: true, priority: 100,
    keywords: ['openai','gpt','inteligencia artificial','chatbot','ia'],
    plans: [
      { name: 'Plus', description: 'GPT-4o + DALL-E 3 + Plugins', priceUSD: 20.00, features: ['GPT-4o acesso prioritário','DALL-E 3 imagens','Análise de dados','Navegação web','Plugins avançados'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'ChatGPT Pro', slug: 'chatgpt-pro', category: 'ai',
    description: 'Acesso ilimitado ao o1 e GPT-4o, a versão mais poderosa da OpenAI para uso intensivo.',
    color: '#10A37F', imageUrl: 'https://www.google.com/s2/favicons?domain=openai.com&sz=128',
    isFeatured: true, priority: 99,
    keywords: ['openai','gpt','o1','inteligencia artificial','pro'],
    plans: [
      { name: 'Pro', description: 'Acesso ilimitado o1 + GPT-4o', priceUSD: 89.99, features: ['o1 ilimitado','GPT-4o ilimitado','Sora acesso','Ferramentas avançadas','Suporte prioritário'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Claude Pro', slug: 'claude-pro', category: 'ai',
    description: 'IA da Anthropic com janela de contexto de 200K tokens, Claude 3.5 Sonnet e raciocínio avançado.',
    color: '#D4A76A', imageUrl: 'https://www.google.com/s2/favicons?domain=anthropic.com&sz=128',
    isFeatured: true, priority: 95,
    keywords: ['anthropic','claude','inteligencia artificial','llm'],
    plans: [
      { name: 'Pro', description: 'Claude 3.5 Sonnet + Projetos', priceUSD: 20.00, features: ['Claude 3.5 Sonnet','5x mais uso','Projetos e memória','Acesso prioritário','Claude Artifacts'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Claude Max', slug: 'claude-max', category: 'ai',
    description: 'Tudo do Pro com 5x ou 20x mais uso — para os utilizadores mais exigentes da Anthropic.',
    color: '#D4A76A', imageUrl: 'https://www.google.com/s2/favicons?domain=anthropic.com&sz=128',
    isFeatured: false, priority: 90,
    keywords: ['anthropic','claude','inteligencia artificial'],
    plans: [
      { name: 'Max 5x', description: '5x mais que Pro', priceUSD: 69.99, features: ['5x mais uso que Pro','Claude 3.5 Sonnet Opus','Projetos avançados','Acesso antecipado'], isPopular: false, processingDays: 1 },
      { name: 'Max 20x', description: '20x mais que Pro', priceUSD: 89.99, features: ['20x mais uso que Pro','Modelos mais recentes','Prioridade máxima','Acesso beta'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Gemini Advanced', slug: 'gemini-advanced', category: 'ai',
    description: 'O modelo mais avançado do Google com integração no Gmail, Docs, Sheets e 2TB Google One.',
    color: '#4285F4', imageUrl: 'https://www.google.com/s2/favicons?domain=google.com&sz=128',
    isFeatured: true, priority: 92,
    keywords: ['google','gemini','inteligencia artificial','bard'],
    plans: [
      { name: 'Google One AI Premium', description: 'Gemini Ultra + 2TB storage', priceUSD: 19.99, features: ['Gemini Ultra 1.0','2TB Google One','Gmail, Docs, Sheets integração','Prioridade de acesso','NotebookLM Plus'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Grok Premium', slug: 'grok-premium', category: 'ai',
    description: 'IA da xAI com acesso ao Grok-3, análise de imagens e integração com o X (Twitter).',
    color: '#000000', imageUrl: 'https://www.google.com/s2/favicons?domain=x.ai&sz=128',
    isFeatured: false, priority: 80,
    keywords: ['xai','grok','twitter','inteligencia artificial'],
    plans: [
      { name: 'Premium', description: 'Grok-3 acesso prioritário', priceUSD: 16.00, features: ['Grok-3 Beta','Análise de imagens','Integração X Premium','Geração de imagens Aurora'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Perplexity Pro', slug: 'perplexity-pro', category: 'ai',
    description: 'Motor de pesquisa com IA que cita fontes em tempo real. Acesso ao GPT-4o, Claude e Gemini.',
    color: '#20808D', imageUrl: 'https://www.google.com/s2/favicons?domain=perplexity.ai&sz=128',
    isFeatured: true, priority: 85,
    keywords: ['perplexity','pesquisa','inteligencia artificial','search'],
    plans: [
      { name: 'Pro', description: 'Pesquisa ilimitada multi-modelo', priceUSD: 20.00, features: ['300+ pesquisas Pro/dia','GPT-4o, Claude, Gemini','Geração de imagens','Upload de ficheiros','API acesso'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Midjourney', slug: 'midjourney', category: 'ai',
    description: 'A plataforma de geração de imagens com IA mais avançada do mundo. Arte digital profissional.',
    color: '#2B2D31', imageUrl: 'https://www.google.com/s2/favicons?domain=midjourney.com&sz=128',
    isFeatured: true, priority: 88,
    keywords: ['midjourney','imagens','arte','inteligencia artificial','design'],
    plans: [
      { name: 'Basic', description: '200 imagens/mês', priceUSD: 10.00, features: ['200 gerações/mês','Uso comercial','Discord + Web','3 jobs simultâneos'], isPopular: false, processingDays: 1 },
      { name: 'Standard', description: '15h GPU + Relax ilimitado', priceUSD: 30.00, features: ['15h fast GPU/mês','Relax mode ilimitado','Uso comercial','3 sessões simultâneas'], isPopular: true, processingDays: 1 },
      { name: 'Pro', description: '30h GPU + Stealth Mode', priceUSD: 49.99, features: ['30h fast GPU','Stealth/privado','12 sessões simultâneas','Uso comercial completo'], isPopular: false, processingDays: 1 }
    ]
  },
  {
    name: 'Runway Gen-3', slug: 'runway-ml', category: 'ai',
    description: 'Geração de vídeo com IA de qualidade cinematográfica. Transforme texto em vídeo profissional.',
    color: '#000000', imageUrl: 'https://www.google.com/s2/favicons?domain=runwayml.com&sz=128',
    isFeatured: false, priority: 75,
    keywords: ['runway','video','inteligencia artificial','gen3'],
    plans: [
      { name: 'Standard', description: '625 créditos/mês', priceUSD: 15.00, features: ['625 créditos/mês','Gen-3 Alpha Turbo','4K exportação','Uso comercial'], isPopular: true, processingDays: 1 },
      { name: 'Pro', description: '2250 créditos/mês', priceUSD: 35.00, features: ['2250 créditos/mês','Gen-3 completo','Prioridade','Custom branding'], isPopular: false, processingDays: 1 }
    ]
  },
  {
    name: 'ElevenLabs', slug: 'elevenlabs', category: 'ai',
    description: 'Síntese de voz com IA ultra-realista. Clone a sua voz ou crie narrações profissionais.',
    color: '#F5C51C', imageUrl: 'https://www.google.com/s2/favicons?domain=elevenlabs.io&sz=128',
    isFeatured: false, priority: 78,
    keywords: ['elevenlabs','voz','audio','inteligencia artificial','narração'],
    plans: [
      { name: 'Starter', description: '30K caracteres/mês', priceUSD: 5.00, features: ['30K caracteres/mês','Clone de voz básico','MP3 export','30+ idiomas'], isPopular: false, processingDays: 1 },
      { name: 'Creator', description: '100K caracteres/mês', priceUSD: 22.00, features: ['100K caracteres/mês','Clone de voz HD','Downloads ilimitados','API acesso'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Cursor Pro', slug: 'cursor-pro', category: 'ai',
    description: 'IDE com IA integrada para programadores. GPT-4o e Claude dentro do seu editor de código.',
    color: '#1A1A2E', imageUrl: 'https://www.google.com/s2/favicons?domain=cursor.com&sz=128',
    isFeatured: true, priority: 82,
    keywords: ['cursor','programação','código','inteligencia artificial','ide'],
    plans: [
      { name: 'Pro', description: '500 requisições fast/mês', priceUSD: 20.00, features: ['500 req. fast/mês','Slow requests ilimitadas','GPT-4o, Claude Sonnet','Tab autocomplete','Agent mode'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Windsurf Pro', slug: 'windsurf-pro', category: 'ai',
    description: 'Editor de código com IA da Codeium. Cascade AI agent para programação autónoma.',
    color: '#0A84FF', imageUrl: 'https://www.google.com/s2/favicons?domain=codeium.com&sz=128',
    isFeatured: false, priority: 72,
    keywords: ['windsurf','codeium','programação','inteligencia artificial'],
    plans: [
      { name: 'Pro', description: 'Cascade Premium flows', priceUSD: 15.00, features: ['Cascade Premium ilimitado','Claude 3.5 Sonnet','GPT-4o','Autocomplete avançado','Multifile edit'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Jasper AI', slug: 'jasper-ai', category: 'ai',
    description: 'IA de criação de conteúdo de marketing. Templates profissionais para copy, blogs e anúncios.',
    color: '#6C2AE0', imageUrl: 'https://www.google.com/s2/favicons?domain=jasper.ai&sz=128',
    isFeatured: false, priority: 65,
    keywords: ['jasper','marketing','copywriting','inteligencia artificial'],
    plans: [
      { name: 'Creator', description: '1 seat, conteúdo ilimitado', priceUSD: 49.00, features: ['Conteúdo IA ilimitado','50+ templates','Brand Voice','Jasper Art 200 imagens/mês','Chrome extension'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Gamma AI', slug: 'gamma-ai', category: 'ai',
    description: 'Crie apresentações, documentos e sites bonitos com IA em segundos.',
    color: '#7B5EA7', imageUrl: 'https://www.google.com/s2/favicons?domain=gamma.app&sz=128',
    isFeatured: false, priority: 70,
    keywords: ['gamma','apresentações','powerpoint','inteligencia artificial'],
    plans: [
      { name: 'Plus', description: '400 créditos/mês', priceUSD: 10.00, features: ['400 créditos IA/mês','Apresentações ilimitadas','Export PDF/PPT','Domínio personalizado'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Suno AI', slug: 'suno-ai', category: 'ai',
    description: 'Crie músicas completas com IA — letra, voz, instrumentos — em segundos.',
    color: '#FF6B35', imageUrl: 'https://www.google.com/s2/favicons?domain=suno.com&sz=128',
    isFeatured: false, priority: 68,
    keywords: ['suno','musica','audio','inteligencia artificial'],
    plans: [
      { name: 'Pro', description: '2500 créditos/mês', priceUSD: 10.00, features: ['2500 créditos/mês','Uso comercial','Download sem marca','10 prioridade queue'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Ideogram AI', slug: 'ideogram-ai', category: 'ai',
    description: 'Geração de imagens com IA especializada em texto perfeito dentro das imagens.',
    color: '#FF4785', imageUrl: 'https://www.google.com/s2/favicons?domain=ideogram.ai&sz=128',
    isFeatured: false, priority: 62,
    keywords: ['ideogram','imagens','texto','inteligencia artificial'],
    plans: [
      { name: 'Plus', description: '400 prioridade gerações/mês', priceUSD: 16.00, features: ['400 gerações priority','Imagens pesquisa privada','Uso comercial','Canvas de edição'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Character AI Plus', slug: 'character-ai', category: 'ai',
    description: 'Converse com personagens de IA criadas pelos utilizadores. Entretenimento e aprendizagem.',
    color: '#09B97B', imageUrl: 'https://www.google.com/s2/favicons?domain=character.ai&sz=128',
    isFeatured: false, priority: 60,
    keywords: ['character ai','chatbot','entretenimento','inteligencia artificial'],
    plans: [
      { name: 'c.ai+', description: 'Sem limites de mensagens', priceUSD: 9.99, features: ['Mensagens ilimitadas','Respostas mais rápidas','Memória avançada','Acesso antecipado features'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Synthesia', slug: 'synthesia', category: 'ai',
    description: 'Crie vídeos profissionais com avatares IA. Sem câmara, sem estúdio, sem ator.',
    color: '#7B2FBE', imageUrl: 'https://www.google.com/s2/favicons?domain=synthesia.io&sz=128',
    isFeatured: false, priority: 65,
    keywords: ['synthesia','video','avatar','inteligencia artificial'],
    plans: [
      { name: 'Starter', description: '10 vídeos/mês', priceUSD: 29.00, features: ['10 vídeos/mês','120+ avatares IA','60+ idiomas','1080p export'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'HeyGen', slug: 'heygen', category: 'ai',
    description: 'Vídeos com avatar IA com lips-sync perfeito. Duplique o seu rosto em vídeo.',
    color: '#4C6EF5', imageUrl: 'https://www.google.com/s2/favicons?domain=heygen.com&sz=128',
    isFeatured: false, priority: 62,
    keywords: ['heygen','video','avatar','inteligencia artificial'],
    plans: [
      { name: 'Creator', description: '15 créditos/mês', priceUSD: 29.00, features: ['15 créditos vídeo/mês','Avatar personalizado','40+ idiomas','Remove marca dágua'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Replit Core', slug: 'replit-core', category: 'ai',
    description: 'IDE online com IA, deploy automático e colaboração em tempo real para programadores.',
    color: '#F26207', imageUrl: 'https://www.google.com/s2/favicons?domain=replit.com&sz=128',
    isFeatured: false, priority: 70,
    keywords: ['replit','programação','deploy','inteligencia artificial'],
    plans: [
      { name: 'Core', description: 'Dev + deploy ilimitado', priceUSD: 25.00, features: ['Ghostwriter IA avançado','Deploy ilimitado','Bounties acesso','Storage 50GB','Custom domains'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Poe Premium', slug: 'poe-premium', category: 'ai',
    description: 'Acesso a GPT-4, Claude, Gemini, Llama e centenas de bots IA numa só plataforma.',
    color: '#6B4CF6', imageUrl: 'https://www.google.com/s2/favicons?domain=poe.com&sz=128',
    isFeatured: false, priority: 68,
    keywords: ['poe','chatbot','inteligencia artificial','quora'],
    plans: [
      { name: 'Premium', description: 'Multi-modelo ilimitado', priceUSD: 19.99, features: ['GPT-4o, Claude, Gemini','1M+ pontos/mês','Bots customizados','Multimodal acesso'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Adobe Firefly', slug: 'adobe-firefly', category: 'ai',
    description: 'IA generativa da Adobe com uso comercial seguro integrada em toda a Creative Cloud.',
    color: '#FF6A00', imageUrl: 'https://www.google.com/s2/favicons?domain=adobe.com&sz=128',
    isFeatured: false, priority: 72,
    keywords: ['adobe','firefly','imagens','inteligencia artificial','design'],
    plans: [
      { name: 'Premium', description: '100 créditos/mês', priceUSD: 9.99, features: ['100 créditos Firefly/mês','Uso comercial','Text effects','Generative fill','Creative Cloud integração'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Kling AI', slug: 'kling-ai', category: 'ai',
    description: 'Geração de vídeo de alta qualidade com IA chinesa — alternativa ao Sora.',
    color: '#1A1A2E', imageUrl: 'https://www.google.com/s2/favicons?domain=klingai.com&sz=128',
    isFeatured: false, priority: 58,
    keywords: ['kling','video','inteligencia artificial','kuaishou'],
    plans: [
      { name: 'Pro', description: '660 créditos/mês', priceUSD: 15.00, features: ['660 créditos/mês','Vídeo até 3 min','1080p export','Uso comercial'], isPopular: true, processingDays: 1 }
    ]
  },

  // ==========================================================
  // STREAMING DE VÍDEO
  // ==========================================================
  {
    name: 'Netflix', slug: 'netflix', category: 'streaming',
    description: 'A maior plataforma de streaming com filmes, séries e documentários originais em 4K HDR.',
    color: '#E50914', imageUrl: 'https://www.google.com/s2/favicons?domain=netflix.com&sz=128',
    isFeatured: true, priority: 100,
    keywords: ['netflix','series','filmes','streaming'],
    plans: [
      { name: 'Standard com Anúncios', description: 'Full HD 2 ecrãs com anúncios', priceUSD: 6.99, features: ['Full HD 1080p','2 ecrãs','Com anúncios','Downloads limitados'], isPopular: false, processingDays: 2 },
      { name: 'Standard', description: 'Full HD 2 ecrãs sem anúncios', priceUSD: 13.99, features: ['Full HD 1080p','2 ecrãs','Sem anúncios','Downloads incluídos'], isPopular: true, processingDays: 2 },
      { name: 'Premium', description: '4K Ultra HD 4 ecrãs', priceUSD: 17.99, features: ['4K Ultra HD + HDR','4 ecrãs','Sem anúncios','Downloads ilimitados','Áudio espacial'], isPopular: false, processingDays: 2 }
    ]
  },
  {
    name: 'Disney+', slug: 'disney-plus', category: 'streaming',
    description: 'Disney, Marvel, Star Wars, Pixar e National Geographic num só lugar.',
    color: '#113CCF', imageUrl: 'https://www.google.com/s2/favicons?domain=disneyplus.com&sz=128',
    isFeatured: true, priority: 95,
    keywords: ['disney','marvel','star wars','pixar','streaming'],
    plans: [
      { name: 'Standard', description: 'Full HD com anúncios', priceUSD: 7.99, features: ['Full HD 1080p','4 ecrãs','Com anúncios'], isPopular: false, processingDays: 2 },
      { name: 'Premium', description: '4K Ultra HD sem anúncios', priceUSD: 13.99, features: ['4K Ultra HD','4 ecrãs','Sem anúncios','Downloads incluídos'], isPopular: true, processingDays: 2 }
    ]
  },
  {
    name: 'Prime Video', slug: 'prime-video', category: 'streaming',
    description: 'Filmes, séries originais Amazon e desportos ao vivo incluídos com Amazon Prime.',
    color: '#00A8E1', imageUrl: 'https://www.google.com/s2/favicons?domain=primevideo.com&sz=128',
    isFeatured: false, priority: 85,
    keywords: ['amazon','prime video','streaming','filmes'],
    plans: [
      { name: 'Prime Video', description: 'Incluído no Amazon Prime', priceUSD: 8.99, features: ['4K HDR','3 ecrãs','Downloads offline','Amazon Originals'], isPopular: true, processingDays: 2 }
    ]
  },
  {
    name: 'Max (HBO)', slug: 'max-hbo', category: 'streaming',
    description: 'HBO, DC, Warner Bros, Cartoon Network e conteúdo premium numa plataforma.',
    color: '#002BFF', imageUrl: 'https://www.google.com/s2/favicons?domain=max.com&sz=128',
    isFeatured: false, priority: 90,
    keywords: ['hbo','max','streaming','series'],
    plans: [
      { name: 'With Ads', description: 'Full HD com anúncios', priceUSD: 9.99, features: ['Full HD','2 ecrãs','Com anúncios','HBO, DC, WB'], isPopular: false, processingDays: 2 },
      { name: 'Ad-Free', description: 'Full HD sem anúncios', priceUSD: 15.99, features: ['Full HD','3 ecrãs','Sem anúncios','Downloads incluídos'], isPopular: true, processingDays: 2 },
      { name: 'Ultimate', description: '4K HDR Dolby Atmos', priceUSD: 19.99, features: ['4K HDR','4 ecrãs','Dolby Atmos','Downloads ilimitados'], isPopular: false, processingDays: 2 }
    ]
  },
  {
    name: 'Hulu', slug: 'hulu', category: 'streaming',
    description: 'Streaming com TV ao vivo, filmes e séries originais exclusivas da Disney.',
    color: '#1CE783', imageUrl: 'https://www.google.com/s2/favicons?domain=hulu.com&sz=128',
    isFeatured: false, priority: 80,
    keywords: ['hulu','streaming','tv','series'],
    plans: [
      { name: 'Hulu', description: 'Com anúncios', priceUSD: 7.99, features: ['Full HD','Com anúncios','TV ao vivo','Originais'], isPopular: false, processingDays: 2 },
      { name: 'Hulu No Ads', description: 'Sem anúncios', priceUSD: 17.99, features: ['Full HD','Sem anúncios','Downloads incluídos'], isPopular: true, processingDays: 2 }
    ]
  },
  {
    name: 'Paramount+', slug: 'paramount-plus', category: 'streaming',
    description: 'CBS, Paramount Pictures, MTV, BET, Comedy Central e Nickelodeon.',
    color: '#0064FF', imageUrl: 'https://www.google.com/s2/favicons?domain=paramountplus.com&sz=128',
    isFeatured: false, priority: 75,
    keywords: ['paramount','streaming','cbs','mtv'],
    plans: [
      { name: 'Essential', description: 'Com anúncios', priceUSD: 5.99, features: ['Full HD','Com anúncios','CBS Live'], isPopular: false, processingDays: 2 },
      { name: 'Showtime Bundle', description: 'Sem anúncios + Showtime', priceUSD: 11.99, features: ['Full HD','Sem anúncios','Showtime incluído'], isPopular: true, processingDays: 2 }
    ]
  },
  {
    name: 'Crunchyroll', slug: 'crunchyroll', category: 'streaming',
    description: 'O maior catálogo de anime com episódios simultâneos ao Japão e conteúdo exclusivo.',
    color: '#F47521', imageUrl: 'https://www.google.com/s2/favicons?domain=crunchyroll.com&sz=128',
    isFeatured: false, priority: 82,
    keywords: ['crunchyroll','anime','manga','streaming'],
    plans: [
      { name: 'Fan', description: '1 ecrã HD', priceUSD: 7.99, features: ['HD 1080p','1 ecrã','Sem anúncios','Catálogo completo'], isPopular: false, processingDays: 1 },
      { name: 'Mega Fan', description: '4 ecrãs HD', priceUSD: 9.99, features: ['HD 1080p','4 ecrãs','Sem anúncios','Downloads offline'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Apple TV+', slug: 'apple-tv-plus', category: 'streaming',
    description: 'Séries e filmes originais Apple premiados. Ted Lasso, The Morning Show, Severance.',
    color: '#555555', imageUrl: 'https://www.google.com/s2/favicons?domain=apple.com&sz=128',
    isFeatured: false, priority: 78,
    keywords: ['apple','streaming','series','filmes'],
    plans: [
      { name: 'Apple TV+', description: '6 membros família', priceUSD: 9.99, features: ['4K HDR','6 membros','Conteúdo original Apple','Downloads offline'], isPopular: true, processingDays: 2 }
    ]
  },
  {
    name: 'Peacock Premium', slug: 'peacock', category: 'streaming',
    description: 'NBC, Universal Pictures, WWE, Premier League e Bravo numa plataforma.',
    color: '#000000', imageUrl: 'https://www.google.com/s2/favicons?domain=peacocktv.com&sz=128',
    isFeatured: false, priority: 70,
    keywords: ['peacock','nbc','streaming','universal'],
    plans: [
      { name: 'Premium', description: 'Com anúncios', priceUSD: 7.99, features: ['Full HD','Com anúncios','NBC, Universal','WWE, Premier League'], isPopular: false, processingDays: 2 },
      { name: 'Premium Plus', description: 'Sem anúncios', priceUSD: 13.99, features: ['Full HD','Sem anúncios','Downloads incluídos'], isPopular: true, processingDays: 2 }
    ]
  },
  {
    name: 'YouTube Premium', slug: 'youtube-premium', category: 'streaming',
    description: 'YouTube e YouTube Music sem anúncios, downloads offline e reprodução em background.',
    color: '#FF0000', imageUrl: 'https://www.google.com/s2/favicons?domain=youtube.com&sz=128',
    isFeatured: false, priority: 85,
    keywords: ['youtube','google','streaming','musica'],
    plans: [
      { name: 'Individual', description: '1 conta Premium', priceUSD: 13.99, features: ['Sem anúncios','YouTube Music','Downloads offline','Background play'], isPopular: true, processingDays: 1 },
      { name: 'Family', description: '6 membros', priceUSD: 22.99, features: ['6 contas Premium','Sem anúncios','YouTube Music','Downloads offline'], isPopular: false, processingDays: 1 }
    ]
  },
  {
    name: 'Discovery+', slug: 'discovery-plus', category: 'streaming',
    description: 'Discovery Channel, Animal Planet, HGTV, Food Network, TLC e muito mais.',
    color: '#0B55E1', imageUrl: 'https://www.google.com/s2/favicons?domain=discoveryplus.com&sz=128',
    isFeatured: false, priority: 65,
    keywords: ['discovery','animal planet','streaming','documentarios'],
    plans: [
      { name: 'Ad-Lite', description: 'Com anúncios', priceUSD: 4.99, features: ['Full HD','Com anúncios','Discovery+ completo'], isPopular: false, processingDays: 2 },
      { name: 'Ad-Free', description: 'Sem anúncios', priceUSD: 8.99, features: ['Full HD','Sem anúncios','Downloads incluídos'], isPopular: true, processingDays: 2 }
    ]
  },
  {
    name: 'ESPN+', slug: 'espn-plus', category: 'streaming',
    description: 'UFC ao vivo, NFL, MLB, NHL, MLS e desportos internacionais exclusivos.',
    color: '#CC0000', imageUrl: 'https://www.google.com/s2/favicons?domain=espn.com&sz=128',
    isFeatured: false, priority: 72,
    keywords: ['espn','desporto','ufc','nfl','streaming'],
    plans: [
      { name: 'ESPN+', description: 'Desportos ao vivo', priceUSD: 10.99, features: ['Desportos ao vivo','UFC Fight Night','NFL, MLB, NHL','ESPN Originals'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'MUBI', slug: 'mubi', category: 'streaming',
    description: 'Cinema de autor, filmes independentes e clássicos curados por cinéfilos do mundo.',
    color: '#2A2A2A', imageUrl: 'https://www.google.com/s2/favicons?domain=mubi.com&sz=128',
    isFeatured: false, priority: 60,
    keywords: ['mubi','cinema','filmes','arte'],
    plans: [
      { name: 'MUBI', description: '30 filmes curados/mês', priceUSD: 10.99, features: ['30 filmes curados','Cinema mundial','Clássicos','Acesso offline'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Shudder', slug: 'shudder', category: 'streaming',
    description: 'A maior plataforma de terror, thriller e suspense do mundo. Horror sem limites.',
    color: '#CC0000', imageUrl: 'https://www.google.com/s2/favicons?domain=shudder.com&sz=128',
    isFeatured: false, priority: 55,
    keywords: ['shudder','terror','horror','streaming'],
    plans: [
      { name: 'Shudder', description: 'Terror ilimitado', priceUSD: 5.99, features: ['Terror sem anúncios','Originais exclusivos','Clássicos do horror','Novidades semanais'], isPopular: true, processingDays: 1 }
    ]
  },

  // ==========================================================
  // MÚSICA
  // ==========================================================
  {
    name: 'Spotify Premium', slug: 'spotify-premium', category: 'music',
    description: 'A maior plataforma de streaming de música com 100M+ faixas, podcasts e audiobooks.',
    color: '#1DB954', imageUrl: 'https://www.google.com/s2/favicons?domain=spotify.com&sz=128',
    isFeatured: true, priority: 100,
    keywords: ['spotify','musica','podcast','streaming'],
    plans: [
      { name: 'Individual', description: '1 conta Premium', priceUSD: 9.99, features: ['100M+ músicas','Sem anúncios','Downloads offline','Alta qualidade'], isPopular: true, processingDays: 1 },
      { name: 'Duo', description: '2 contas Premium', priceUSD: 12.99, features: ['2 contas Premium','Sem anúncios','Downloads offline','Playlists partilhadas'], isPopular: false, processingDays: 1 },
      { name: 'Family', description: '6 contas Premium', priceUSD: 15.99, features: ['6 contas Premium','Sem anúncios','Spotify Kids','Downloads offline'], isPopular: false, processingDays: 1 }
    ]
  },
  {
    name: 'Apple Music', slug: 'apple-music', category: 'music',
    description: 'Mais de 100 milhões de músicas em Áudio Espacial Dolby Atmos com qualidade lossless.',
    color: '#FC3C44', imageUrl: 'https://www.google.com/s2/favicons?domain=apple.com&sz=128',
    isFeatured: false, priority: 90,
    keywords: ['apple','musica','dolby','streaming'],
    plans: [
      { name: 'Individual', description: '1 conta', priceUSD: 10.99, features: ['100M+ músicas','Áudio Espacial Dolby','Downloads offline','Apple Music Radio'], isPopular: true, processingDays: 1 },
      { name: 'Family', description: '6 membros', priceUSD: 16.99, features: ['6 contas','Áudio Espacial Dolby','Downloads offline','Sincronização biblioteca'], isPopular: false, processingDays: 1 }
    ]
  },
  {
    name: 'Deezer Premium', slug: 'deezer-premium', category: 'music',
    description: 'Streaming de música com 90 milhões de faixas, Flow personalizado e HiFi quality.',
    color: '#EF5466', imageUrl: 'https://www.google.com/s2/favicons?domain=deezer.com&sz=128',
    isFeatured: false, priority: 78,
    keywords: ['deezer','musica','hifi','streaming'],
    plans: [
      { name: 'Premium', description: '1 conta Premium', priceUSD: 9.99, features: ['90M+ músicas','Sem anúncios','Downloads offline','HiFi Quality'], isPopular: true, processingDays: 1 },
      { name: 'Family', description: '6 contas', priceUSD: 14.99, features: ['6 contas Premium','Sem anúncios','Downloads offline','Controlo parental'], isPopular: false, processingDays: 1 }
    ]
  },
  {
    name: 'Tidal HiFi', slug: 'tidal-hifi', category: 'music',
    description: 'Streaming musical em qualidade Lossless, MQA e Dolby Atmos. Máxima fidelidade.',
    color: '#000000', imageUrl: 'https://www.google.com/s2/favicons?domain=tidal.com&sz=128',
    isFeatured: false, priority: 75,
    keywords: ['tidal','hifi','lossless','musica'],
    plans: [
      { name: 'HiFi', description: 'Qualidade Lossless', priceUSD: 10.99, features: ['Lossless FLAC','100M+ músicas','Sem anúncios','Downloads offline'], isPopular: false, processingDays: 1 },
      { name: 'HiFi Plus', description: 'MQA + Dolby Atmos', priceUSD: 19.99, features: ['MQA máxima qualidade','Dolby Atmos','Sony 360 Reality Audio','Downloads ilimitados'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'YouTube Music Premium', slug: 'youtube-music', category: 'music',
    description: 'Música do YouTube sem anúncios com downloads offline e reprodução em background.',
    color: '#FF0000', imageUrl: 'https://www.google.com/s2/favicons?domain=youtube.com&sz=128',
    isFeatured: false, priority: 72,
    keywords: ['youtube','musica','google','streaming'],
    plans: [
      { name: 'Individual', description: '1 conta Music Premium', priceUSD: 10.99, features: ['Sem anúncios','Downloads offline','Background play','Smart mixes'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'SoundCloud Go+', slug: 'soundcloud-go', category: 'music',
    description: '200M+ faixas independentes sem anúncios com qualidade máxima de áudio.',
    color: '#FF5500', imageUrl: 'https://www.google.com/s2/favicons?domain=soundcloud.com&sz=128',
    isFeatured: false, priority: 65,
    keywords: ['soundcloud','musica','independente','streaming'],
    plans: [
      { name: 'Go+', description: 'Acesso total sem anúncios', priceUSD: 9.99, features: ['200M+ faixas','Sem anúncios','Downloads offline','Background play'], isPopular: true, processingDays: 1 }
    ]
  },

  // ==========================================================
  // SOFTWARE & DESIGN
  // ==========================================================
  {
    name: 'Canva Pro', slug: 'canva-pro', category: 'software',
    description: 'Design profissional com 100M+ templates premium, remoção de fundo e IA Magic Studio.',
    color: '#00C4CC', imageUrl: 'https://www.google.com/s2/favicons?domain=canva.com&sz=128',
    isFeatured: true, priority: 95,
    keywords: ['canva','design','grafico','templates'],
    plans: [
      { name: 'Pro', description: 'Funcionalidades premium completas', priceUSD: 12.99, features: ['Templates premium ilimitados','Remoção de fundo IA','Magic Resize','100GB storage','Brand Kit'], isPopular: true, processingDays: 1 },
      { name: 'Teams', description: 'Para equipas', priceUSD: 14.99, features: ['Tudo do Pro','Colaboração equipa','Brand Kit avançado','Suporte prioritário'], isPopular: false, processingDays: 1 }
    ]
  },
  {
    name: 'Adobe Creative Cloud', slug: 'adobe-cc', category: 'software',
    description: 'Photoshop, Illustrator, Premiere, After Effects e toda a suite Adobe em um plano.',
    color: '#FF0000', imageUrl: 'https://www.google.com/s2/favicons?domain=adobe.com&sz=128',
    isFeatured: true, priority: 92,
    keywords: ['adobe','photoshop','illustrator','premiere','design'],
    plans: [
      { name: 'Photography', description: 'Lightroom + Photoshop', priceUSD: 19.99, features: ['Lightroom Classic + Cloud','Photoshop','20GB storage','Portfolio online'], isPopular: false, processingDays: 3 },
      { name: 'Single App', description: 'Uma app à escolha', priceUSD: 29.99, features: ['1 app CC completa','100GB storage','Adobe Fonts','Portfolio'], isPopular: true, processingDays: 3 },
      { name: 'All Apps', description: '20+ aplicações completas', priceUSD: 49.99, features: ['20+ apps CC','100GB storage','Adobe Firefly IA','Adobe Express'], isPopular: false, processingDays: 3 }
    ]
  },
  {
    name: 'Figma Professional', slug: 'figma-pro', category: 'software',
    description: 'Design de interface e prototipagem colaborativa. A ferramenta #1 de design de produto.',
    color: '#F24E1E', imageUrl: 'https://www.google.com/s2/favicons?domain=figma.com&sz=128',
    isFeatured: false, priority: 88,
    keywords: ['figma','design','ui','ux','prototipagem'],
    plans: [
      { name: 'Professional', description: 'Projetos ilimitados', priceUSD: 15.00, features: ['Projetos ilimitados','Componentes ilimitados','Histórico versões','API access'], isPopular: true, processingDays: 1 },
      { name: 'Organization', description: 'Para equipas grandes', priceUSD: 45.00, features: ['Tudo do Professional','SSO','Branching avançado','Design system analytics'], isPopular: false, processingDays: 2 }
    ]
  },
  {
    name: 'Notion Plus', slug: 'notion-plus', category: 'software',
    description: 'All-in-one workspace para notas, wikis, databases, projetos e IA integrada.',
    color: '#000000', imageUrl: 'https://www.google.com/s2/favicons?domain=notion.so&sz=128',
    isFeatured: false, priority: 85,
    keywords: ['notion','notas','produtividade','workspace'],
    plans: [
      { name: 'Plus', description: 'Funcionalidades avançadas', priceUSD: 16.00, features: ['Guests ilimitados','Histórico 30 dias','Uploads ilimitados','Notion AI incluída'], isPopular: true, processingDays: 1 },
      { name: 'Business', description: 'Para equipas', priceUSD: 15.00, features: ['SAML SSO','Permissões avançadas','Analytics','Suporte prioritário'], isPopular: false, processingDays: 1 }
    ]
  },
  {
    name: 'Grammarly Premium', slug: 'grammarly-premium', category: 'software',
    description: 'IA de escrita avançada com correção de gramática, estilo, clareza e detecção de plágio.',
    color: '#15C39A', imageUrl: 'https://www.google.com/s2/favicons?domain=grammarly.com&sz=128',
    isFeatured: false, priority: 80,
    keywords: ['grammarly','escrita','gramatica','ingles'],
    plans: [
      { name: 'Premium', description: 'Escrita avançada com IA', priceUSD: 12.00, features: ['Correção avançada','Detecção plágio','Sugestões estilo','Tone detector'], isPopular: true, processingDays: 1 },
      { name: 'Business', description: 'Para equipas', priceUSD: 15.00, features: ['Tudo do Premium','Style guide da equipa','Analytics','Suporte 24/7'], isPopular: false, processingDays: 1 }
    ]
  },
  {
    name: 'CapCut Pro', slug: 'capcut-pro', category: 'software',
    description: 'Editor de vídeo profissional com IA para mobile e desktop. Templates virais TikTok.',
    color: '#000000', imageUrl: 'https://www.google.com/s2/favicons?domain=capcut.com&sz=128',
    isFeatured: false, priority: 82,
    keywords: ['capcut','video','edicao','tiktok','reels'],
    plans: [
      { name: 'Pro', description: 'Funcionalidades avançadas', priceUSD: 7.99, features: ['1080p export sem marca','Efeitos premium','IA tools avançados','Cloud storage 1TB'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Microsoft 365', slug: 'microsoft-365', category: 'software',
    description: 'Word, Excel, PowerPoint, Teams, Outlook e 1TB OneDrive para toda a família.',
    color: '#0078D4', imageUrl: 'https://www.google.com/s2/favicons?domain=microsoft.com&sz=128',
    isFeatured: true, priority: 90,
    keywords: ['microsoft','word','excel','powerpoint','office'],
    plans: [
      { name: 'Personal', description: '1 pessoa, 5 dispositivos', priceUSD: 9.99, features: ['Word, Excel, PowerPoint','1TB OneDrive','Outlook Premium','5 dispositivos'], isPopular: true, processingDays: 2 },
      { name: 'Family', description: 'Até 6 pessoas', priceUSD: 12.99, features: ['6 utilizadores','1TB OneDrive cada','Microsoft Teams','Todas as apps Office'], isPopular: false, processingDays: 2 }
    ]
  },
  {
    name: 'Procreate', slug: 'procreate', category: 'software',
    description: 'A melhor aplicação de pintura digital para iPad com centenas de brushes profissionais.',
    color: '#1B1B1B', imageUrl: 'https://www.google.com/s2/favicons?domain=procreate.com&sz=128',
    isFeatured: false, priority: 75,
    keywords: ['procreate','pintura','digital','ipad','arte'],
    plans: [
      { name: 'Procreate', description: 'Compra única para iPad', priceUSD: 12.99, features: ['Pintura digital HD','600+ brushes','Animação','Procreate Dreams'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Final Cut Pro', slug: 'final-cut-pro', category: 'software',
    description: 'Editor de vídeo profissional da Apple com renderização por hardware e ProRes RAW.',
    color: '#2D2D2D', imageUrl: 'https://www.google.com/s2/favicons?domain=apple.com&sz=128',
    isFeatured: false, priority: 72,
    keywords: ['final cut','apple','video','edicao'],
    plans: [
      { name: 'Final Cut Pro', description: 'Licença única para Mac', priceUSD: 89.99, features: ['Edição 4K/8K','ProRes RAW','Magnetic Timeline','Uso profissional'], isPopular: true, processingDays: 3 }
    ]
  },
  {
    name: 'DaVinci Resolve Studio', slug: 'davinci-resolve', category: 'software',
    description: 'Edição de vídeo, color grading e VFX profissional. Usado em Hollywood.',
    color: '#101010', imageUrl: 'https://www.google.com/s2/favicons?domain=blackmagicdesign.com&sz=128',
    isFeatured: false, priority: 68,
    keywords: ['davinci','resolve','video','color grading'],
    plans: [
      { name: 'Studio', description: 'Licença perpétua completa', priceUSD: 89.99, features: ['Color grading avançado','Fusion VFX','Fairlight Audio','Noise Reduction IA'], isPopular: true, processingDays: 3 }
    ]
  },
  {
    name: 'Sketch', slug: 'sketch', category: 'software',
    description: 'Ferramenta de design de interface para Mac com componentes reutilizáveis e protótipos.',
    color: '#F7B500', imageUrl: 'https://www.google.com/s2/favicons?domain=sketch.com&sz=128',
    isFeatured: false, priority: 65,
    keywords: ['sketch','design','ui','mac','interface'],
    plans: [
      { name: 'Standard', description: 'Licença anual para Mac', priceUSD: 9.00, features: ['Edição local','Colaboração cloud','Protótipos interativos','Plugins ecosystem'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Logic Pro', slug: 'logic-pro', category: 'software',
    description: 'O DAW profissional da Apple para composição e produção musical no Mac.',
    color: '#333333', imageUrl: 'https://www.google.com/s2/favicons?domain=apple.com&sz=128',
    isFeatured: false, priority: 68,
    keywords: ['logic','apple','musica','producao','daw'],
    plans: [
      { name: 'Logic Pro', description: 'Compra única para Mac', priceUSD: 69.99, features: ['DAW profissional','70GB sons e loops','Dolby Atmos mixing','Spatial Audio'], isPopular: true, processingDays: 2 }
    ]
  },

  // ==========================================================
  // GAMING
  // ==========================================================
  {
    name: 'Xbox Game Pass Ultimate', slug: 'xbox-game-pass', category: 'gaming',
    description: 'Centenas de jogos no PC, Xbox e Cloud Gaming com novidades no dia de lançamento.',
    color: '#107C10', imageUrl: 'https://www.google.com/s2/favicons?domain=xbox.com&sz=128',
    isFeatured: true, priority: 95,
    keywords: ['xbox','microsoft','gamepass','jogos','cloud gaming'],
    plans: [
      { name: 'PC Game Pass', description: 'Jogos para PC + EA Play', priceUSD: 11.99, features: ['100+ jogos PC','EA Play incluído','Day-one releases','Multijogador online'], isPopular: false, processingDays: 1 },
      { name: 'Ultimate', description: 'PC + Xbox + Cloud Gaming', priceUSD: 17.99, features: ['300+ jogos','Cloud Gaming xCloud','EA Play','Xbox Live Gold','Day-one releases'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'PlayStation Plus', slug: 'playstation-plus', category: 'gaming',
    description: 'Multijogador online, jogos mensais gratuitos e catálogo de 700+ jogos PS4/PS5.',
    color: '#003087', imageUrl: 'https://www.google.com/s2/favicons?domain=playstation.com&sz=128',
    isFeatured: true, priority: 92,
    keywords: ['playstation','sony','ps4','ps5','jogos'],
    plans: [
      { name: 'Essential', description: 'Multijogador + 3 jogos/mês', priceUSD: 9.99, features: ['Multijogador online','3 jogos/mês','Descontos exclusivos','100GB cloud save'], isPopular: false, processingDays: 2 },
      { name: 'Extra', description: '700+ jogos PS4/PS5', priceUSD: 14.99, features: ['Tudo do Essential','700+ jogos','EA Play incluído'], isPopular: true, processingDays: 2 },
      { name: 'Premium', description: 'Catálogo + streaming', priceUSD: 17.99, features: ['Tudo do Extra','Clássicos PS1/PSP/PS2','Cloud Streaming','Demos exclusivas'], isPopular: false, processingDays: 2 }
    ]
  },
  {
    name: 'Nintendo Switch Online', slug: 'nintendo-online', category: 'gaming',
    description: 'Multijogador online, jogos NES/SNES/N64/Mega Drive e armazenamento na nuvem.',
    color: '#E4000F', imageUrl: 'https://www.google.com/s2/favicons?domain=nintendo.com&sz=128',
    isFeatured: false, priority: 85,
    keywords: ['nintendo','switch','online','jogos'],
    plans: [
      { name: 'Individual', description: '1 conta Nintendo', priceUSD: 3.99, features: ['Multijogador online','NES + SNES clássicos','Cloud saves','App Nintendo'], isPopular: false, processingDays: 1 },
      { name: 'Expansion Pack', description: 'N64, Mega Drive + DLC', priceUSD: 7.49, features: ['N64 e Mega Drive','DLC Animal Crossing','Mario Kart 8 DLC','Acesso Sega Genesis'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'EA Play', slug: 'ea-play', category: 'gaming',
    description: 'Jogos EA mais recentes, acesso antecipado e descontos de 10% na loja EA.',
    color: '#FF4747', imageUrl: 'https://www.google.com/s2/favicons?domain=ea.com&sz=128',
    isFeatured: false, priority: 80,
    keywords: ['ea','electronic arts','fifa','battlefield','jogos'],
    plans: [
      { name: 'EA Play', description: 'PC via Steam / EA App', priceUSD: 4.99, features: ['100+ jogos EA','10h trials antecipados','10% desconto EA Store','EA Sports, Battlefield'], isPopular: true, processingDays: 1 },
      { name: 'EA Play Pro', description: 'Jogos novos no lançamento', priceUSD: 14.99, features: ['Jogos completos no lançamento','FC 25, Madden completos','10% desconto','Conteúdo especial'], isPopular: false, processingDays: 1 }
    ]
  },
  {
    name: 'Ubisoft+', slug: 'ubisoft-plus', category: 'gaming',
    description: 'Mais de 100 jogos Ubisoft — Assassin\'s Creed, Far Cry, Rainbow Six, The Crew.',
    color: '#0070FF', imageUrl: 'https://www.google.com/s2/favicons?domain=ubisoft.com&sz=128',
    isFeatured: false, priority: 75,
    keywords: ['ubisoft','assassins creed','far cry','jogos'],
    plans: [
      { name: 'Classics', description: '100+ jogos clássicos', priceUSD: 7.99, features: ['100+ jogos Ubisoft','Assassin\'s Creed série','Far Cry série','Updates incluídas'], isPopular: false, processingDays: 1 },
      { name: 'Premium', description: 'Novos + DLC incluídos', priceUSD: 17.99, features: ['Novos jogos no lançamento','DLC season passes','Uplay+ extras','Early access'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Discord Nitro', slug: 'discord-nitro', category: 'gaming',
    description: 'Emojis animados, upload 500MB, 4K streaming, efeitos de voz e decorações de perfil.',
    color: '#5865F2', imageUrl: 'https://www.google.com/s2/favicons?domain=discord.com&sz=128',
    isFeatured: false, priority: 85,
    keywords: ['discord','nitro','gaming','chat','comunidade'],
    plans: [
      { name: 'Nitro Basic', description: 'Funcionalidades básicas', priceUSD: 2.99, features: ['Emojis animados','Avatar animado','Upload 50MB','2 Server Boosts'], isPopular: false, processingDays: 1 },
      { name: 'Nitro', description: 'Experiência completa', priceUSD: 9.99, features: ['Upload 500MB','4K streaming','2 Server Boosts','Decorações de perfil','Actividades'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'GeForce Now', slug: 'geforce-now', category: 'gaming',
    description: 'Cloud gaming com RTX ON usando os jogos da sua biblioteca Steam, Epic e GOG.',
    color: '#76B900', imageUrl: 'https://www.google.com/s2/favicons?domain=nvidia.com&sz=128',
    isFeatured: false, priority: 72,
    keywords: ['nvidia','geforce','cloud gaming','rtx','jogos'],
    plans: [
      { name: 'Priority', description: 'RTX ON, 1080p 60fps', priceUSD: 9.99, features: ['RTX ray tracing','1080p/60fps','NVIDIA DLSS','Sessões 6h'], isPopular: true, processingDays: 1 },
      { name: 'Ultimate', description: '4K 120fps, RTX 4080', priceUSD: 19.99, features: ['4K HDR 120fps','DLSS 3 Frame Gen','RTX 4080 virtual','Sessões 8h'], isPopular: false, processingDays: 1 }
    ]
  },
  {
    name: 'Steam Wallet', slug: 'steam-wallet', category: 'gaming',
    description: 'Créditos para a maior loja de jogos do mundo — milhares de títulos para PC.',
    color: '#1B2838', imageUrl: 'https://www.google.com/s2/favicons?domain=steampowered.com&sz=128',
    isFeatured: false, priority: 88,
    keywords: ['steam','valve','jogos','pc','wallet'],
    plans: [
      { name: '$10 USD', description: 'Saldo Steam $10', priceUSD: 10.00, features: ['$10 de crédito Steam','Qualquer jogo Steam','DLC e conteúdo','Não expira'], isPopular: false, processingDays: 2 },
      { name: '$20 USD', description: 'Saldo Steam $20', priceUSD: 20.00, features: ['$20 de crédito Steam','Qualquer jogo Steam','DLC e conteúdo','Não expira'], isPopular: true, processingDays: 2 },
      { name: '$50 USD', description: 'Saldo Steam $50', priceUSD: 50.00, features: ['$50 de crédito Steam','Qualquer jogo Steam','DLC e conteúdo','Não expira'], isPopular: false, processingDays: 2 }
    ]
  },
  {
    name: 'Valorant Points', slug: 'valorant-points', category: 'gaming',
    description: 'Moeda oficial do Valorant para skins de armas, agentes, battle pass e cosméticos.',
    color: '#FF4655', imageUrl: 'https://www.google.com/s2/favicons?domain=playvalorant.com&sz=128',
    isFeatured: false, priority: 82,
    keywords: ['valorant','riot','vp','skins','fps'],
    plans: [
      { name: '475 VP', description: '475 Valorant Points', priceUSD: 4.99, features: ['475 VP','Skins básicas','Moeda oficial Riot','Entrega imediata'], isPopular: false, processingDays: 2 },
      { name: '1000 VP', description: '1000 Valorant Points', priceUSD: 9.99, features: ['1000 VP','Skins e sprays','Battle Pass parcial','Entrega imediata'], isPopular: true, processingDays: 2 },
      { name: '2050 VP', description: '2050 Valorant Points', priceUSD: 19.99, features: ['2050 VP','Bundle completo de skins','Skins premium','Melhor valor'], isPopular: false, processingDays: 2 }
    ]
  },
  {
    name: 'Roblox Premium', slug: 'roblox-premium', category: 'gaming',
    description: 'Robux mensais, acesso a itens exclusivos e capacidade de vender itens na Roblox.',
    color: '#E02020', imageUrl: 'https://www.google.com/s2/favicons?domain=roblox.com&sz=128',
    isFeatured: false, priority: 78,
    keywords: ['roblox','robux','gaming','premium'],
    plans: [
      { name: '450 Robux/mês', description: 'Premium 450', priceUSD: 4.99, features: ['450 Robux/mês','Vender itens','Marketplace acesso','10% bónus Robux'], isPopular: false, processingDays: 1 },
      { name: '1000 Robux/mês', description: 'Premium 1000', priceUSD: 9.99, features: ['1000 Robux/mês','Vender itens','Marketplace acesso','10% bónus Robux'], isPopular: true, processingDays: 1 },
      { name: '2200 Robux/mês', description: 'Premium 2200', priceUSD: 19.99, features: ['2200 Robux/mês','Vender itens','Melhor valor','10% bónus Robux'], isPopular: false, processingDays: 1 }
    ]
  },
  {
    name: 'Humble Bundle Choice', slug: 'humble-bundle', category: 'gaming',
    description: '12 jogos premium mensais para guardar para sempre, com desconto na loja e apoio à caridade.',
    color: '#CC2929', imageUrl: 'https://www.google.com/s2/favicons?domain=humblebundle.com&sz=128',
    isFeatured: false, priority: 65,
    keywords: ['humble','bundle','jogos','caridade','pc'],
    plans: [
      { name: 'Humble Choice', description: '12 jogos/mês para guardar', priceUSD: 11.99, features: ['12 jogos/mês para guardar','20% desconto na loja','DRM-free quando possível','Apoio a caridades'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Twitch Prime / Turbo', slug: 'twitch-turbo', category: 'gaming',
    description: 'Twitch sem anúncios, emoticons exclusivos, armazenamento de VODs alargado.',
    color: '#9146FF', imageUrl: 'https://www.google.com/s2/favicons?domain=twitch.tv&sz=128',
    isFeatured: false, priority: 70,
    keywords: ['twitch','streaming','gaming','prime'],
    plans: [
      { name: 'Turbo', description: 'Sem anúncios + extras', priceUSD: 11.99, features: ['Sem anúncios','Chat badge exclusivo','VOD 60 dias','Emoticons Turbo'], isPopular: true, processingDays: 1 }
    ]
  },

  // ==========================================================
  // INTERNET & CONECTIVIDADE
  // ==========================================================
  {
    name: 'Starlink Residential', slug: 'starlink-residential', category: 'internet',
    description: 'Internet via satélite de alta velocidade da SpaceX. 100-250 Mbps em qualquer lugar.',
    color: '#0A0A0A', imageUrl: 'https://www.google.com/s2/favicons?domain=starlink.com&sz=128',
    isFeatured: true, priority: 100,
    keywords: ['starlink','spacex','internet','satelite','elon musk'],
    plans: [
      { name: 'Residential', description: 'Uso residencial ilimitado', priceUSD: 69.99, features: ['100-250 Mbps download','Dados ilimitados','Latência 20-40ms','Suporte técnico'], isPopular: true, processingDays: 5 },
      { name: 'Priority', description: 'Internet prioritária', priceUSD: 89.99, features: ['250-1000 Mbps','Dados prioritários 50GB+','Para negócios','SLA avançado'], isPopular: false, processingDays: 5 }
    ]
  },
  {
    name: 'Starlink Roam', slug: 'starlink-roam', category: 'internet',
    description: 'Internet Starlink portátil — leve para viagens, campismo ou qualquer lugar do mundo.',
    color: '#0A0A0A', imageUrl: 'https://www.google.com/s2/favicons?domain=starlink.com&sz=128',
    isFeatured: false, priority: 90,
    keywords: ['starlink','roam','portátil','viagem','satelite'],
    plans: [
      { name: 'Roam Global', description: 'Internet global em movimento', priceUSD: 89.99, features: ['Uso global','Internet em movimento','Pausar e retomar','Compatível com Residential'], isPopular: true, processingDays: 5 }
    ]
  },
  // ===== NOVOS SERVIÇOS DO CATÁLOGO =====
  {
    name: 'Showmax', slug: 'showmax', category: 'streaming',
    description: 'Conteúdo africano premium, séries locais e Premier League para mobile.',
    color: '#E50914', imageUrl: 'https://www.google.com/s2/favicons?domain=showmax.com&sz=128',
    isFeatured: true, priority: 90,
    keywords: ['showmax','africa','futebol','premier league','series'],
    plans: [
      { name: 'Mobile', description: 'Apenas no telemóvel', priceUSD: 4.00, features: ['1 ecrã','HD mobile','Conteúdo africano','Premier League mobile'], isPopular: true, processingDays: 1 },
      { name: 'Standard', description: '2 ecrãs simultâneos', priceUSD: 8.00, features: ['2 ecrãs','Full HD','Downloads','Sem anúncios'], isPopular: false, processingDays: 1 }
    ]
  },
  {
    name: 'DStv Stream', slug: 'dstv-stream', category: 'streaming',
    description: 'Desporto ao vivo, canais de TV e entretenimento africano em streaming.',
    color: '#009FE3', imageUrl: 'https://www.google.com/s2/favicons?domain=dstv.com&sz=128',
    isFeatured: true, priority: 92,
    keywords: ['dstv','desporto','africa','futebol','canal'],
    plans: [
      { name: 'Access', description: 'Canais básicos + desporto', priceUSD: 7.99, features: ['50+ canais','Desporto ao vivo','Gravação cloud','Go app'], isPopular: false, processingDays: 1 },
      { name: 'Premium', description: 'Todos os canais + SuperSport', priceUSD: 19.99, features: ['200+ canais','SuperSport completo','4K disponível','Família completa'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Boomplay Music', slug: 'boomplay-music', category: 'music',
    description: 'A maior plataforma de streaming de música focada em África. Afrobeats, kizomba e muito mais.',
    color: '#FF6B00', imageUrl: 'https://www.google.com/s2/favicons?domain=boomplay.com&sz=128',
    isFeatured: true, priority: 88,
    keywords: ['boomplay','africa','afrobeats','musica','kizomba','afro'],
    plans: [
      { name: 'Premium', description: 'Sem anúncios + downloads', priceUSD: 1.99, features: ['Sem anúncios','Downloads offline','Alta qualidade','75M+ músicas'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Audiomack Premium', slug: 'audiomack-premium', category: 'music',
    description: 'Streaming de mixtapes, hip-hop, afrobeats e R&B sem limites.',
    color: '#FE6B08', imageUrl: 'https://www.google.com/s2/favicons?domain=audiomack.com&sz=128',
    isFeatured: false, priority: 78,
    keywords: ['audiomack','hiphop','afrobeats','musica','mixtape'],
    plans: [
      { name: 'Premium', description: 'Tudo sem anúncios', priceUSD: 4.99, features: ['Sem anúncios','Downloads offline','Alta qualidade','Artistas independentes'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'CuriosityStream', slug: 'curiositystream', category: 'streaming',
    description: 'Documentários de ciência, história, natureza e tecnologia. Ideal para aprendizagem.',
    color: '#00A8E0', imageUrl: 'https://www.google.com/s2/favicons?domain=curiositystream.com&sz=128',
    isFeatured: false, priority: 70,
    keywords: ['documentarios','ciencia','historia','curiosity','educacao'],
    plans: [
      { name: 'Premium', description: '4K + acesso completo', priceUSD: 4.99, features: ['4K disponível','3.000+ documentários','Sem anúncios','Downloads'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'DAZN', slug: 'dazn-sport', category: 'streaming',
    description: 'Streaming de desporto ao vivo — boxe, MMA, futebol europeu e atletismo.',
    color: '#F5A623', imageUrl: 'https://www.google.com/s2/favicons?domain=dazn.com&sz=128',
    isFeatured: false, priority: 72,
    keywords: ['dazn','boxe','mma','desporto','futebol'],
    plans: [
      { name: 'Standard', description: 'Desporto ao vivo ilimitado', priceUSD: 9.99, features: ['Boxe e MMA ao vivo','Futebol europeu','Champions League','Sem contrato'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Pocket Casts Plus', slug: 'pocket-casts-plus', category: 'music',
    description: 'O melhor reprodutor de podcasts com sincronização entre dispositivos.',
    color: '#F43E37', imageUrl: 'https://www.google.com/s2/favicons?domain=pocketcasts.com&sz=128',
    isFeatured: false, priority: 65,
    keywords: ['podcasts','audio','pocket casts','reprodutor'],
    plans: [
      { name: 'Plus', description: 'Funcionalidades premium', priceUSD: 3.99, features: ['Temas exclusivos','Armazenamento cloud 10GB','Efeitos de áudio','Sincronização instantânea'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Todoist Pro', slug: 'todoist-pro', category: 'productivity',
    description: 'Gestor de tarefas e rotinas inteligente com lembretes e filtros avançados.',
    color: '#DB4035', imageUrl: 'https://www.google.com/s2/favicons?domain=todoist.com&sz=128',
    isFeatured: false, priority: 68,
    keywords: ['todoist','tarefas','produtividade','planeamento'],
    plans: [
      { name: 'Pro', description: 'Tarefas ilimitadas + reminders', priceUSD: 5.00, features: ['300 projetos ativos','Lembretes ilimitados','Filtros e etiquetas','Histórico de atividade'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'TickTick Premium', slug: 'ticktick-premium', category: 'productivity',
    description: 'Gestão de tarefas com calendário integrado e timer Pomodoro.',
    color: '#4772FA', imageUrl: 'https://www.google.com/s2/favicons?domain=ticktick.com&sz=128',
    isFeatured: false, priority: 65,
    keywords: ['ticktick','tarefas','pomodoro','calendario','produtividade'],
    plans: [
      { name: 'Premium', description: 'Funcionalidades avançadas', priceUSD: 2.99, features: ['Calendário integrado','Timer Pomodoro','Hábitos ilimitados','Temas e widgets'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'DeepL Pro', slug: 'deepl-pro', category: 'productivity',
    description: 'Tradutor automático de altíssima fidelidade. Melhor que o Google Translate para negócios.',
    color: '#003CFF', imageUrl: 'https://www.google.com/s2/favicons?domain=deepl.com&sz=128',
    isFeatured: false, priority: 72,
    keywords: ['deepl','tradutor','traducao','ingles','negocio'],
    plans: [
      { name: 'Starter', description: '10 documentos/mês', priceUSD: 8.74, features: ['10 documentos traduzidos','Glossário personalizado','Modo formal/informal','API básica'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Otter.ai Pro', slug: 'otter-ai-pro', category: 'ai',
    description: 'Transcrição automática de reuniões, aulas e entrevistas com IA.',
    color: '#1BC2A2', imageUrl: 'https://www.google.com/s2/favicons?domain=otter.ai&sz=128',
    isFeatured: false, priority: 70,
    keywords: ['otter','transcricao','reunioes','ai','notas'],
    plans: [
      { name: 'Pro', description: '6000 min/mês de transcrição', priceUSD: 10.00, features: ['6.000 min/mês','Exportação Word/PDF','Pesquisa avançada','Partilha em equipa'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'DataCamp', slug: 'datacamp', category: 'education',
    description: 'Formação em ciência de dados, Python, SQL, R e machine learning.',
    color: '#03EF62', imageUrl: 'https://www.google.com/s2/favicons?domain=datacamp.com&sz=128',
    isFeatured: false, priority: 78,
    keywords: ['datacamp','python','sql','data science','machine learning'],
    plans: [
      { name: 'Individual', description: 'Acesso completo à plataforma', priceUSD: 25.00, features: ['400+ cursos','Projetos práticos','Certificações de carreira','Python, SQL, R, Tableau'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Memrise Pro', slug: 'memrise-pro', category: 'education',
    description: 'Aprenda vocabulário e idiomas rapidamente com repetição espaçada e vídeos nativos.',
    color: '#65CCB8', imageUrl: 'https://www.google.com/s2/favicons?domain=memrise.com&sz=128',
    isFeatured: false, priority: 65,
    keywords: ['memrise','idiomas','vocabulario','aprendizagem','ingles'],
    plans: [
      { name: 'Pro', description: 'Acesso ilimitado', priceUSD: 8.99, features: ['Vídeos de nativos','Sem anúncios','Todas as línguas','Progresso offline'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Babbel', slug: 'babbel-app', category: 'education',
    description: 'Aprenda inglês, francês, espanhol e mais com conversação prática e real.',
    color: '#47A05A', imageUrl: 'https://www.google.com/s2/favicons?domain=babbel.com&sz=128',
    isFeatured: false, priority: 72,
    keywords: ['babbel','ingles','idiomas','conversacao','aprendizagem'],
    plans: [
      { name: 'Assinatura', description: '10 idiomas disponíveis', priceUSD: 9.95, features: ['10+ idiomas','Lições de 15 min','Reconhecimento de voz','Jogos de vocabulário'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'ProtonMail Plus', slug: 'protonmail-plus', category: 'security',
    description: 'Email suíço criptografado end-to-end. Privacidade total, sem rastreamento.',
    color: '#6D4AFF', imageUrl: 'https://www.google.com/s2/favicons?domain=proton.me&sz=128',
    isFeatured: false, priority: 68,
    keywords: ['protonmail','email','privacidade','encriptacao','seguranca'],
    plans: [
      { name: 'Plus', description: '15GB + domínio personalizado', priceUSD: 4.99, features: ['15GB armazenamento','1 domínio personalizado','5 endereços email','Suporte prioritário'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Kaspersky Plus', slug: 'kaspersky-plus', category: 'security',
    description: 'Antivírus premiado com proteção contra malware, ransomware e phishing.',
    color: '#00A650', imageUrl: 'https://www.google.com/s2/favicons?domain=kaspersky.com&sz=128',
    isFeatured: false, priority: 66,
    keywords: ['kaspersky','antivirus','seguranca','malware','protecao'],
    plans: [
      { name: 'Plus (5 disp.)', description: 'Proteção + VPN + Gestor senhas', priceUSD: 3.99, features: ['5 dispositivos','Antivírus avançado','VPN 300MB/dia','Gestor de passwords'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Strava Subscription', slug: 'strava-subscription', category: 'other',
    description: 'Métricas avançadas de treino para corredores e ciclistas. GPS e análise de performance.',
    color: '#FC4C02', imageUrl: 'https://www.google.com/s2/favicons?domain=strava.com&sz=128',
    isFeatured: false, priority: 60,
    keywords: ['strava','corrida','ciclismo','fitness','treino','desporto'],
    plans: [
      { name: 'Premium', description: 'Análise avançada de treino', priceUSD: 5.00, features: ['Análise detalhada','Comparação de segmentos','Planos de treino','Leaderboards globais'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Chess.com Diamond', slug: 'chess-diamond', category: 'other',
    description: 'A maior plataforma de xadrez do mundo com análise por IA e aulas dos melhores jogadores.',
    color: '#7FA650', imageUrl: 'https://www.google.com/s2/favicons?domain=chess.com&sz=128',
    isFeatured: false, priority: 58,
    keywords: ['chess','xadrez','jogos','estrategia','tabuleiro'],
    plans: [
      { name: 'Diamond', description: 'Acesso total + análise IA', priceUSD: 6.99, features: ['Análise ilimitada IA','Aulas de GMs','Puzzles ilimitados','Torneios exclusivos'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Truecaller Premium', slug: 'truecaller-premium', category: 'other',
    description: 'Identifique e bloqueie chamadas spam automaticamente. Essencial no dia a dia.',
    color: '#00A4E4', imageUrl: 'https://www.google.com/s2/favicons?domain=truecaller.com&sz=128',
    isFeatured: false, priority: 62,
    keywords: ['truecaller','spam','chamadas','identificacao','bloqueio'],
    plans: [
      { name: 'Premium', description: 'Anti-spam avançado', priceUSD: 1.89, features: ['Identificação avançada','Bloqueio automático','Sem anúncios','Quem viu o seu perfil'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Airalo eSIM', slug: 'airalo-esim', category: 'internet',
    description: 'eSIM virtual para viagens internacionais. Internet em mais de 200 países sem roaming.',
    color: '#FF7A00', imageUrl: 'https://www.google.com/s2/favicons?domain=airalo.com&sz=128',
    isFeatured: false, priority: 75,
    keywords: ['airalo','esim','viagem','internet','roaming'],
    plans: [
      { name: 'Global 5GB', description: '5GB dados globais', priceUSD: 24.00, features: ['5GB dados','200+ países','30 dias validade','Ativação imediata'], isPopular: false, processingDays: 1 },
      { name: 'Global 10GB', description: '10GB dados globais', priceUSD: 45.00, features: ['10GB dados','200+ países','30 dias validade','Ativação imediata'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Holafly eSIM', slug: 'holafly-esim', category: 'internet',
    description: 'eSIM com dados ilimitados para viagens. Melhor eSIM para viajantes frequentes.',
    color: '#00C2FF', imageUrl: 'https://www.google.com/s2/favicons?domain=holafly.com&sz=128',
    isFeatured: false, priority: 72,
    keywords: ['holafly','esim','viagem','dados ilimitados'],
    plans: [
      { name: 'eSIM 7 dias', description: 'Dados ilimitados 7 dias', priceUSD: 19.00, features: ['Dados ilimitados','7 dias','60+ países','Hotspot incluído'], isPopular: false, processingDays: 1 },
      { name: 'eSIM 30 dias', description: 'Dados ilimitados 30 dias', priceUSD: 55.00, features: ['Dados ilimitados','30 dias','60+ países','Suporte 24/7'], isPopular: true, processingDays: 1 }
    ]
  },

  // ==========================================================
  // CLOUD & ARMAZENAMENTO
  // ==========================================================
  {
    name: 'Google One', slug: 'google-one', category: 'cloud',
    description: 'Armazenamento extra no Google Drive, Gmail e Fotos com VPN Google e benefícios.',
    color: '#4285F4', imageUrl: 'https://www.google.com/s2/favicons?domain=google.com&sz=128',
    isFeatured: false, priority: 88,
    keywords: ['google','drive','armazenamento','cloud'],
    plans: [
      { name: '100 GB', description: '100GB Google Storage', priceUSD: 1.99, features: ['100GB Drive/Gmail/Fotos','VPN Google','Partilha familiar','Benefícios Google'], isPopular: false, processingDays: 1 },
      { name: '200 GB', description: '200GB Google Storage', priceUSD: 2.99, features: ['200GB Drive/Gmail/Fotos','VPN Google','Partilha familiar'], isPopular: true, processingDays: 1 },
      { name: '2 TB', description: '2TB Google Storage', priceUSD: 9.99, features: ['2TB Drive/Gmail/Fotos','VPN Google','Suporte premium','Partilha familiar'], isPopular: false, processingDays: 1 }
    ]
  },
  {
    name: 'Dropbox Plus', slug: 'dropbox-plus', category: 'cloud',
    description: 'Armazenamento seguro em nuvem com 2TB, sincronização inteligente e colaboração.',
    color: '#0061FF', imageUrl: 'https://www.google.com/s2/favicons?domain=dropbox.com&sz=128',
    isFeatured: false, priority: 82,
    keywords: ['dropbox','armazenamento','cloud','sincronização'],
    plans: [
      { name: 'Plus', description: '2TB de armazenamento', priceUSD: 11.99, features: ['2TB armazenamento','Sincronização Smart','Recuperação 180 dias','Transferências 2GB'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'iCloud+', slug: 'icloud-plus', category: 'cloud',
    description: 'Armazenamento Apple com Private Relay, Hide My Email e HomeKit Secure Video.',
    color: '#1D7FF4', imageUrl: 'https://www.google.com/s2/favicons?domain=icloud.com&sz=128',
    isFeatured: false, priority: 80,
    keywords: ['icloud','apple','armazenamento','cloud'],
    plans: [
      { name: '50 GB', description: '50GB armazenamento iCloud', priceUSD: 0.99, features: ['50GB armazenamento','Fotos e backup','Partilha familiar'], isPopular: false, processingDays: 1 },
      { name: '200 GB', description: '200GB com Private Relay', priceUSD: 2.99, features: ['200GB','iCloud Private Relay','Hide My Email','HomeKit Video'], isPopular: true, processingDays: 1 },
      { name: '2 TB', description: '2TB máximo premium', priceUSD: 9.99, features: ['2TB armazenamento','Private Relay','Hide My Email','Partilha familiar 6'], isPopular: false, processingDays: 1 }
    ]
  },
  {
    name: 'Proton Drive', slug: 'proton-drive', category: 'cloud',
    description: 'Armazenamento encriptado end-to-end da Proton. Zero-knowledge suíço.',
    color: '#6D4AFF', imageUrl: 'https://www.google.com/s2/favicons?domain=proton.me&sz=128',
    isFeatured: false, priority: 72,
    keywords: ['proton','drive','armazenamento','privacidade','encriptação'],
    plans: [
      { name: 'Plus', description: '200GB encriptados', priceUSD: 3.99, features: ['200GB storage','End-to-end encryption','Zero-knowledge','5 utilizadores'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'MEGA Pro', slug: 'mega-pro', category: 'cloud',
    description: 'Armazenamento cloud encriptado de ponta a ponta com partilha de ficheiros anónima.',
    color: '#D9272E', imageUrl: 'https://www.google.com/s2/favicons?domain=mega.io&sz=128',
    isFeatured: false, priority: 70,
    keywords: ['mega','armazenamento','cloud','encriptação'],
    plans: [
      { name: 'Pro Lite', description: '400GB armazenamento', priceUSD: 4.99, features: ['400GB storage','Encriptação E2E','Partilha segura','Apps desktop e mobile'], isPopular: false, processingDays: 1 },
      { name: 'Pro I', description: '2TB armazenamento', priceUSD: 9.99, features: ['2TB storage','Encriptação E2E','Transferência 2TB/mês'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'pCloud Premium', slug: 'pcloud', category: 'cloud',
    description: 'Armazenamento seguro com criptografia do lado do cliente e acesso multi-dispositivo.',
    color: '#00B9EF', imageUrl: 'https://www.google.com/s2/favicons?domain=pcloud.com&sz=128',
    isFeatured: false, priority: 68,
    keywords: ['pcloud','armazenamento','cloud','backup'],
    plans: [
      { name: '500 GB', description: '500GB cloud seguro', priceUSD: 4.99, features: ['500GB','Criptografia TLS/SSL','5 dispositivos','Apps desktop/mobile'], isPopular: false, processingDays: 1 },
      { name: '2 TB', description: '2TB máxima capacidade', priceUSD: 9.99, features: ['2TB','pCloud Crypto opcional','Apps completas','Backup automático'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'OneDrive', slug: 'onedrive', category: 'cloud',
    description: '1TB de armazenamento Microsoft integrado com Office 365 e Windows.',
    color: '#0078D4', imageUrl: 'https://www.google.com/s2/favicons?domain=microsoft.com&sz=128',
    isFeatured: false, priority: 75,
    keywords: ['onedrive','microsoft','armazenamento','office'],
    plans: [
      { name: '100 GB', description: '100GB adicional', priceUSD: 1.99, features: ['100GB OneDrive','Integração Office','6 dispositivos','Apps mobile'], isPopular: false, processingDays: 1 },
      { name: 'Microsoft 365 Personal (1TB)', description: '1TB com Office incluído', priceUSD: 9.99, features: ['1TB OneDrive','Word, Excel, PowerPoint','Outlook','5 dispositivos'], isPopular: true, processingDays: 1 }
    ]
  },

  // ==========================================================
  // HOSTING & VPS
  // ==========================================================
  {
    name: 'Hostinger Premium', slug: 'hostinger', category: 'hosting',
    description: 'Hosting web rápido e acessível com SSL grátis, criador de sites e email incluídos.',
    color: '#7B2FBE', imageUrl: 'https://www.google.com/s2/favicons?domain=hostinger.com&sz=128',
    isFeatured: false, priority: 85,
    keywords: ['hostinger','hosting','wordpress','dominio'],
    plans: [
      { name: 'Premium', description: 'Hosting para iniciantes', priceUSD: 3.99, features: ['100 websites','100GB SSD','SSL grátis','Email grátis'], isPopular: false, processingDays: 2 },
      { name: 'Business', description: 'Para websites de negócio', priceUSD: 5.99, features: ['Websites ilimitados','200GB SSD','SSL grátis','CDN grátis','Diário backup'], isPopular: true, processingDays: 2 }
    ]
  },
  {
    name: 'DigitalOcean', slug: 'digitalocean', category: 'hosting',
    description: 'Droplets, Kubernetes, Databases e App Platform. Cloud para programadores.',
    color: '#0080FF', imageUrl: 'https://www.google.com/s2/favicons?domain=digitalocean.com&sz=128',
    isFeatured: false, priority: 82,
    keywords: ['digitalocean','vps','cloud','devops','kubernetes'],
    plans: [
      { name: 'Droplet Basic 1GB', description: 'VPS 1GB RAM', priceUSD: 6.00, features: ['1GB RAM','25GB SSD','1TB transfer','1 vCPU'], isPopular: false, processingDays: 1 },
      { name: 'Droplet Basic 2GB', description: 'VPS 2GB RAM', priceUSD: 12.00, features: ['2GB RAM','50GB SSD','2TB transfer','2 vCPU'], isPopular: true, processingDays: 1 },
      { name: 'Droplet 4GB', description: 'VPS 4GB RAM', priceUSD: 24.00, features: ['4GB RAM','80GB SSD','4TB transfer','2 vCPU'], isPopular: false, processingDays: 1 }
    ]
  },
  {
    name: 'Vultr Cloud', slug: 'vultr', category: 'hosting',
    description: 'VPS global em 25 localizações com NVMe SSD e performance excepcional.',
    color: '#007BFC', imageUrl: 'https://www.google.com/s2/favicons?domain=vultr.com&sz=128',
    isFeatured: false, priority: 78,
    keywords: ['vultr','vps','cloud','nvme','hosting'],
    plans: [
      { name: 'Cloud Compute 1GB', description: '1GB RAM NVMe', priceUSD: 6.00, features: ['1GB RAM','25GB NVMe SSD','1TB bandwidth','25 localizações'], isPopular: false, processingDays: 1 },
      { name: 'Cloud Compute 2GB', description: '2GB RAM NVMe', priceUSD: 12.00, features: ['2GB RAM','55GB NVMe SSD','2TB bandwidth','IPv6 grátis'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Hetzner Cloud', slug: 'hetzner', category: 'hosting',
    description: 'Servidores cloud alemães de alta qualidade com melhor custo-benefício da Europa.',
    color: '#D50C2D', imageUrl: 'https://www.google.com/s2/favicons?domain=hetzner.com&sz=128',
    isFeatured: false, priority: 80,
    keywords: ['hetzner','vps','cloud','alemanha','europa'],
    plans: [
      { name: 'CX22', description: '2GB RAM, 2 vCPU', priceUSD: 4.49, features: ['2GB RAM','2 vCPU','40GB SSD','20TB traffic'], isPopular: true, processingDays: 1 },
      { name: 'CX32', description: '4GB RAM, 4 vCPU', priceUSD: 8.49, features: ['4GB RAM','4 vCPU','80GB SSD','20TB traffic'], isPopular: false, processingDays: 1 }
    ]
  },
  {
    name: 'Linode (Akamai)', slug: 'linode', category: 'hosting',
    description: 'Servidores cloud da Akamai. Performance, confiabilidade e simplicidade.',
    color: '#00A95C', imageUrl: 'https://www.google.com/s2/favicons?domain=linode.com&sz=128',
    isFeatured: false, priority: 75,
    keywords: ['linode','akamai','vps','cloud'],
    plans: [
      { name: 'Nanode 1GB', description: '1GB RAM cloud', priceUSD: 5.00, features: ['1GB RAM','25GB SSD','1TB transfer','1 vCPU'], isPopular: false, processingDays: 1 },
      { name: 'Linode 2GB', description: '2GB RAM cloud', priceUSD: 10.00, features: ['2GB RAM','50GB SSD','2TB transfer','2 vCPU'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Contabo VPS', slug: 'contabo', category: 'hosting',
    description: 'VPS alemão com enormes recursos por preço acessível. Muito popular em África.',
    color: '#1A1A2E', imageUrl: 'https://www.google.com/s2/favicons?domain=contabo.com&sz=128',
    isFeatured: false, priority: 72,
    keywords: ['contabo','vps','cloud','hosting'],
    plans: [
      { name: 'VPS S', description: '4GB RAM, 100GB SSD', priceUSD: 6.49, features: ['4GB RAM','100GB SSD','32TB traffic','4 vCPU'], isPopular: true, processingDays: 2 },
      { name: 'VPS M', description: '8GB RAM, 200GB SSD', priceUSD: 12.49, features: ['8GB RAM','200GB SSD','32TB traffic','6 vCPU'], isPopular: false, processingDays: 2 }
    ]
  },
  {
    name: 'OVH Cloud', slug: 'ovh-cloud', category: 'hosting',
    description: 'Cloud europeu de referência com servidores dedicados e VPS acessíveis.',
    color: '#123F6D', imageUrl: 'https://www.google.com/s2/favicons?domain=ovhcloud.com&sz=128',
    isFeatured: false, priority: 70,
    keywords: ['ovh','vps','cloud','hosting','europa'],
    plans: [
      { name: 'Starter', description: 'VPS starter 2GB', priceUSD: 6.00, features: ['2GB RAM','20GB SSD','100Mbps','1 vCPU'], isPopular: false, processingDays: 2 },
      { name: 'Essential', description: 'VPS 4GB SSD NVMe', priceUSD: 10.00, features: ['4GB RAM','80GB NVMe','500Mbps','2 vCPU'], isPopular: true, processingDays: 2 }
    ]
  },
  {
    name: 'AWS Lightsail', slug: 'aws-lightsail', category: 'hosting',
    description: 'VPS Amazon Web Services de preço fixo. Fácil de usar, escala da Amazon.',
    color: '#FF9900', imageUrl: 'https://www.google.com/s2/favicons?domain=aws.amazon.com&sz=128',
    isFeatured: false, priority: 78,
    keywords: ['aws','amazon','lightsail','cloud','vps'],
    plans: [
      { name: '2GB RAM', description: '2GB RAM + 60GB SSD', priceUSD: 10.00, features: ['2GB RAM','2 vCPU','60GB SSD','3TB transfer'], isPopular: true, processingDays: 2 },
      { name: '4GB RAM', description: '4GB RAM + 80GB SSD', priceUSD: 20.00, features: ['4GB RAM','2 vCPU','80GB SSD','4TB transfer'], isPopular: false, processingDays: 2 }
    ]
  },

  // ==========================================================
  // WEBSITES & DOMÍNIOS
  // ==========================================================
  {
    name: 'Shopify Basic', slug: 'shopify', category: 'website',
    description: 'Crie a sua loja online profissional com pagamentos, inventário e marketing integrados.',
    color: '#95BF47', imageUrl: 'https://www.google.com/s2/favicons?domain=shopify.com&sz=128',
    isFeatured: false, priority: 85,
    keywords: ['shopify','loja','ecommerce','online'],
    plans: [
      { name: 'Basic', description: 'Loja + 2 contas staff', priceUSD: 39.00, features: ['Loja completa','2 contas staff','SSL grátis','Relatórios básicos'], isPopular: false, processingDays: 2 },
      { name: 'Shopify', description: 'Para lojas em crescimento', priceUSD: 69.99, features: ['5 contas staff','Relatórios profissionais','USPS pricing','Gift cards'], isPopular: true, processingDays: 2 }
    ]
  },
  {
    name: 'Wix Premium', slug: 'wix-premium', category: 'website',
    description: 'Website builder drag-and-drop com 800+ templates, Wix ADI e App Market.',
    color: '#FAAD00', imageUrl: 'https://www.google.com/s2/favicons?domain=wix.com&sz=128',
    isFeatured: false, priority: 80,
    keywords: ['wix','website','builder','dominio'],
    plans: [
      { name: 'Core', description: 'Sem anúncios + domínio', priceUSD: 17.00, features: ['Domínio grátis 1 ano','Sem anúncios Wix','50GB armazenamento','SSL grátis'], isPopular: false, processingDays: 1 },
      { name: 'Business', description: 'E-commerce completo', priceUSD: 36.00, features: ['E-commerce ilimitado','Pagamentos online','Subscrições','Dropshipping'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Squarespace Business', slug: 'squarespace', category: 'website',
    description: 'Websites elegantes com templates de designer, e-commerce e analytics integrados.',
    color: '#000000', imageUrl: 'https://www.google.com/s2/favicons?domain=squarespace.com&sz=128',
    isFeatured: false, priority: 78,
    keywords: ['squarespace','website','portfolio','ecommerce'],
    plans: [
      { name: 'Personal', description: 'Website pessoal completo', priceUSD: 16.00, features: ['Website ilimitado','SSL grátis','Templates premium','Suporte 24/7'], isPopular: false, processingDays: 1 },
      { name: 'Business', description: 'E-commerce e marketing', priceUSD: 23.00, features: ['E-commerce','Marketing tools','CSS personalizado','Integrações avançadas'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Webflow Business', slug: 'webflow', category: 'website',
    description: 'Design web visual profissional sem código com CMS poderoso e hosting incluído.',
    color: '#4353FF', imageUrl: 'https://www.google.com/s2/favicons?domain=webflow.com&sz=128',
    isFeatured: false, priority: 82,
    keywords: ['webflow','website','design','no-code','cms'],
    plans: [
      { name: 'Basic', description: 'Site estático profissional', priceUSD: 14.00, features: ['Site personalizado','500 form submissions','25GB bandwidth','SSL grátis'], isPopular: false, processingDays: 1 },
      { name: 'CMS', description: 'CMS com 2000 items', priceUSD: 23.00, features: ['CMS 2000 items','Forms ilimitados','200GB bandwidth','CMS API'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Framer', slug: 'framer', category: 'website',
    description: 'Crie websites bonitos com animações avançadas, CMS e componentes React.',
    color: '#0099FF', imageUrl: 'https://www.google.com/s2/favicons?domain=framer.com&sz=128',
    isFeatured: false, priority: 75,
    keywords: ['framer','website','animação','no-code','react'],
    plans: [
      { name: 'Basic', description: '1 site, funcionalidades base', priceUSD: 5.00, features: ['1 website','Domínio personalizado','1000 visitantes/mês','CMS 50 items'], isPopular: false, processingDays: 1 },
      { name: 'Pro', description: 'Recursos profissionais', priceUSD: 15.00, features: ['Sites ilimitados','Visitantes ilimitados','CMS ilimitado','Analytics'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'GoDaddy Pro', slug: 'godaddy', category: 'website',
    description: 'Domínios, hosting, email profissional e criador de websites da empresa #1 em domínios.',
    color: '#1BDBDB', imageUrl: 'https://www.google.com/s2/favicons?domain=godaddy.com&sz=128',
    isFeatured: false, priority: 72,
    keywords: ['godaddy','dominio','hosting','email'],
    plans: [
      { name: 'Economy', description: 'Hosting básico + domínio', priceUSD: 5.99, features: ['1 website','100GB armazenamento','SSL grátis','Email básico'], isPopular: false, processingDays: 2 },
      { name: 'Deluxe', description: 'Websites ilimitados', priceUSD: 8.99, features: ['Websites ilimitados','Armazenamento ilimitado','SSL grátis','Marketing tools'], isPopular: true, processingDays: 2 }
    ]
  },

  // ==========================================================
  // EDUCAÇÃO
  // ==========================================================
  {
    name: 'Coursera Plus', slug: 'coursera-plus', category: 'education',
    description: 'Acesso ilimitado a 7000+ cursos de Harvard, MIT, Stanford, Google e IBM.',
    color: '#0056D2', imageUrl: 'https://www.google.com/s2/favicons?domain=coursera.org&sz=128',
    isFeatured: false, priority: 85,
    keywords: ['coursera','cursos','certificados','harvard','mit'],
    plans: [
      { name: 'Coursera Plus', description: 'Cursos ilimitados', priceUSD: 59.00, features: ['7000+ cursos','Certificados incluídos','Harvard, MIT, Google','Projetos práticos'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Udemy Business', slug: 'udemy', category: 'education',
    description: 'Mais de 210.000 cursos online de tecnologia, negócios, design e muito mais.',
    color: '#EC5252', imageUrl: 'https://www.google.com/s2/favicons?domain=udemy.com&sz=128',
    isFeatured: false, priority: 82,
    keywords: ['udemy','cursos','tecnologia','design','aprendizagem'],
    plans: [
      { name: 'Individual Course', description: 'Acesso vitalício a 1 curso', priceUSD: 19.99, features: ['Acesso vitalício','Certificado de conclusão','Download mobile','Recursos extras'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Skillshare Premium', slug: 'skillshare', category: 'education',
    description: 'Cursos criativos de design, fotografia, negócios, animação e música.',
    color: '#02A4A4', imageUrl: 'https://www.google.com/s2/favicons?domain=skillshare.com&sz=128',
    isFeatured: false, priority: 78,
    keywords: ['skillshare','cursos','design','criatividade'],
    plans: [
      { name: 'Premium', description: 'Cursos ilimitados', priceUSD: 16.00, features: ['40000+ cursos','Projetos práticos','Certificados','Download offline'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'MasterClass', slug: 'masterclass', category: 'education',
    description: 'Aprenda com os melhores do mundo: Gordon Ramsay, Serena Williams, Martin Scorsese.',
    color: '#1A1A1A', imageUrl: 'https://www.google.com/s2/favicons?domain=masterclass.com&sz=128',
    isFeatured: false, priority: 80,
    keywords: ['masterclass','cursos','celebridades','aprendizagem'],
    plans: [
      { name: 'Individual', description: '1 conta, acesso completo', priceUSD: 10.00, features: ['180+ instrutores famosos','Workbooks incluídos','App móvel','Novos cursos mensais'], isPopular: false, processingDays: 1 },
      { name: 'Duo', description: '2 contas', priceUSD: 15.00, features: ['2 contas','Acesso completo','Comunidade acesso','Novos cursos'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Codecademy Pro', slug: 'codecademy', category: 'education',
    description: 'Aprenda a programar com cursos interativos de Python, JavaScript, SQL e muito mais.',
    color: '#1F4056', imageUrl: 'https://www.google.com/s2/favicons?domain=codecademy.com&sz=128',
    isFeatured: false, priority: 75,
    keywords: ['codecademy','programação','python','javascript','cursos'],
    plans: [
      { name: 'Pro', description: 'Aprendizagem avançada', priceUSD: 19.99, features: ['Cursos completos','Projetos práticos','Certificados profissionais','Quiz e assessments'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Brilliant Premium', slug: 'brilliant', category: 'education',
    description: 'Matemática, ciência e computação com aprendizagem visual e interativa.',
    color: '#FF6B2B', imageUrl: 'https://www.google.com/s2/favicons?domain=brilliant.org&sz=128',
    isFeatured: false, priority: 72,
    keywords: ['brilliant','matematica','ciencia','interativo'],
    plans: [
      { name: 'Premium', description: 'Acesso completo', priceUSD: 24.99, features: ['60+ cursos interativos','Matemática avançada','Física e Química','Ciência da Computação'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Duolingo Super', slug: 'duolingo-super', category: 'education',
    description: 'Aprenda idiomas sem anúncios com corações ilimitados, Modo Lenda e prática offline.',
    color: '#58CC02', imageUrl: 'https://www.google.com/s2/favicons?domain=duolingo.com&sz=128',
    isFeatured: false, priority: 85,
    keywords: ['duolingo','idiomas','aprendizagem','ingles'],
    plans: [
      { name: 'Super Duolingo', description: 'Sem anúncios + corações ilimitados', priceUSD: 6.99, features: ['Sem anúncios','Corações ilimitados','Modo Lenda','Offline','Estatísticas'], isPopular: true, processingDays: 1 },
      { name: 'Duolingo Max', description: 'Com IA conversacional', priceUSD: 13.99, features: ['Tudo do Super','Explica o meu erro (IA)','Roleplay com IA','Modelos avançados'], isPopular: false, processingDays: 1 }
    ]
  },
  {
    name: 'Babbel', slug: 'babbel', category: 'education',
    description: 'Aprenda idiomas com lições práticas de 15 minutos criadas por especialistas linguistas.',
    color: '#FF5A00', imageUrl: 'https://www.google.com/s2/favicons?domain=babbel.com&sz=128',
    isFeatured: false, priority: 70,
    keywords: ['babbel','idiomas','linguas','aprendizagem'],
    plans: [
      { name: '1 Idioma', description: '1 idioma completo', priceUSD: 13.95, features: ['1 idioma','Revisão com IA','Reconhecimento de voz','Offline access'], isPopular: false, processingDays: 1 },
      { name: 'Todos os Idiomas', description: '14 idiomas disponíveis', priceUSD: 16.95, features: ['14 idiomas','Reconhecimento de voz','Gramática adaptativa','Offline access'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'LinkedIn Premium', slug: 'linkedin-premium', category: 'education',
    description: 'LinkedIn Premium com 21000+ cursos, InMail, insights de emprego e visibilidade.',
    color: '#0A66C2', imageUrl: 'https://www.google.com/s2/favicons?domain=linkedin.com&sz=128',
    isFeatured: false, priority: 80,
    keywords: ['linkedin','cursos','carreira','emprego','networking'],
    plans: [
      { name: 'Career', description: 'Para profissionais', priceUSD: 39.99, features: ['LinkedIn Premium','21000+ cursos','Insights de emprego','InMail 5/mês'], isPopular: true, processingDays: 1 },
      { name: 'Business', description: 'Networking avançado', priceUSD: 49.99, features: ['Tudo do Career','InMail ilimitado','Pesquisa avançada','CRM integração'], isPopular: false, processingDays: 2 }
    ]
  },
  {
    name: 'Rosetta Stone', slug: 'rosetta-stone', category: 'education',
    description: 'O método mais famoso de aprendizagem de idiomas com 25+ línguas e tutores.',
    color: '#F7941D', imageUrl: 'https://www.google.com/s2/favicons?domain=rosettastone.com&sz=128',
    isFeatured: false, priority: 68,
    keywords: ['rosetta stone','idiomas','linguas','aprendizagem'],
    plans: [
      { name: '3 Meses', description: '1 idioma por 3 meses', priceUSD: 35.97, features: ['1 idioma','Reconhecimento de voz','App móvel','Acesso offline'], isPopular: false, processingDays: 1 },
      { name: '12 Meses', description: 'Todos os idiomas', priceUSD: 69.99, features: ['25+ idiomas','Reconhecimento de voz','Tutores ao vivo','Histórias interativas'], isPopular: true, processingDays: 2 }
    ]
  },

  // ==========================================================
  // PRODUTIVIDADE
  // ==========================================================
  {
    name: 'Slack Pro', slug: 'slack-pro', category: 'productivity',
    description: 'Comunicação de equipa com histórico ilimitado, chamadas e integrações avançadas.',
    color: '#4A154B', imageUrl: 'https://www.google.com/s2/favicons?domain=slack.com&sz=128',
    isFeatured: false, priority: 85,
    keywords: ['slack','equipa','comunicação','produtividade'],
    plans: [
      { name: 'Pro', description: 'Para equipas em crescimento', priceUSD: 8.75, features: ['Histórico ilimitado','Chamadas ilimitadas','10GB storage','Integrações ilimitadas'], isPopular: true, processingDays: 1 },
      { name: 'Business+', description: 'Para empresas', priceUSD: 15.00, features: ['SSO SAML','Conformidade avançada','Auditoria de dados','Suporte 24/7'], isPopular: false, processingDays: 2 }
    ]
  },
  {
    name: 'Zoom Pro', slug: 'zoom-pro', category: 'productivity',
    description: 'Videoconferências profissionais ilimitadas com gravação na nuvem e transcrições.',
    color: '#2D8CFF', imageUrl: 'https://www.google.com/s2/favicons?domain=zoom.us&sz=128',
    isFeatured: false, priority: 82,
    keywords: ['zoom','video','reunioes','conferencia'],
    plans: [
      { name: 'Pro', description: 'Reuniões até 100 participantes', priceUSD: 13.32, features: ['Reuniões até 30h','100 participantes','Gravação 5GB cloud','AI Companion'], isPopular: true, processingDays: 1 },
      { name: 'Business', description: 'Reuniões até 300 participantes', priceUSD: 18.32, features: ['300 participantes','Transcrições automáticas','Domínio personalizado','Relatórios'], isPopular: false, processingDays: 2 }
    ]
  },
  {
    name: 'ClickUp Business', slug: 'clickup', category: 'productivity',
    description: 'All-in-one project management com tasks, docs, goals, dashboards e IA integrada.',
    color: '#7B68EE', imageUrl: 'https://www.google.com/s2/favicons?domain=clickup.com&sz=128',
    isFeatured: false, priority: 80,
    keywords: ['clickup','projetos','produtividade','gestão'],
    plans: [
      { name: 'Unlimited', description: 'Funcionalidades sem limites', priceUSD: 7.00, features: ['Storage ilimitado','Integrações ilimitadas','Dashboards ilimitados','Guests ilimitados'], isPopular: false, processingDays: 1 },
      { name: 'Business', description: 'Para equipas avançadas', priceUSD: 12.00, features: ['Automações ilimitadas','Workloads','Goals','Timesheets'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Monday.com Standard', slug: 'monday-com', category: 'productivity',
    description: 'Work OS visual para gerir projetos, fluxos de trabalho e equipa num só lugar.',
    color: '#FF3D57', imageUrl: 'https://www.google.com/s2/favicons?domain=monday.com&sz=128',
    isFeatured: false, priority: 78,
    keywords: ['monday','projetos','gestão','produtividade'],
    plans: [
      { name: 'Basic', description: 'Funcionalidades base', priceUSD: 9.00, features: ['Boards ilimitados','5GB armazenamento','Dashboards básicos'], isPopular: false, processingDays: 1 },
      { name: 'Standard', description: 'Automações e integrações', priceUSD: 12.00, features: ['Timeline','Automações 250/mês','Calendário','Integrações'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Airtable Pro', slug: 'airtable', category: 'productivity',
    description: 'Base de dados visual e poderosa que combina spreadsheet com database.',
    color: '#FCB400', imageUrl: 'https://www.google.com/s2/favicons?domain=airtable.com&sz=128',
    isFeatured: false, priority: 75,
    keywords: ['airtable','database','produtividade','gestão'],
    plans: [
      { name: 'Pro', description: 'Para equipas', priceUSD: 20.00, features: ['5000 records/base','1000 automações/mês','Apps avançadas','Sync ilimitado'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Calendly Teams', slug: 'calendly', category: 'productivity',
    description: 'Agendamento automático de reuniões sem emails de confirmação.',
    color: '#006BFF', imageUrl: 'https://www.google.com/s2/favicons?domain=calendly.com&sz=128',
    isFeatured: false, priority: 72,
    keywords: ['calendly','agendamento','reunioes','produtividade'],
    plans: [
      { name: 'Standard', description: 'Links de agendamento ilimitados', priceUSD: 10.00, features: ['Tipos de eventos ilimitados','Integrações avançadas','Workflows automáticos','Customização'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Trello Premium', slug: 'trello-premium', category: 'productivity',
    description: 'Gestão visual de projetos com boards, Timeline, Dashboard e automações Butler.',
    color: '#0052CC', imageUrl: 'https://www.google.com/s2/favicons?domain=trello.com&sz=128',
    isFeatured: false, priority: 75,
    keywords: ['trello','kanban','projetos','produtividade'],
    plans: [
      { name: 'Premium', description: 'Views e automações avançadas', priceUSD: 10.00, features: ['Views ilimitadas','Dashboard','Timeline Gantt','Workspace templates','Butler ilimitado'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Asana Premium', slug: 'asana', category: 'productivity',
    description: 'Gestão de projetos com timelines Gantt, automações e relatórios avançados.',
    color: '#F06A6A', imageUrl: 'https://www.google.com/s2/favicons?domain=asana.com&sz=128',
    isFeatured: false, priority: 78,
    keywords: ['asana','projetos','gestão','produtividade'],
    plans: [
      { name: 'Premium', description: 'Timeline e automações', priceUSD: 13.49, features: ['Timeline / Gantt','Automações básicas','Relatórios','Forms personalizados'], isPopular: true, processingDays: 1 },
      { name: 'Business', description: 'Portfolios e Goals', priceUSD: 30.49, features: ['Portfolios','Workload','Goals & OKRs','Lock sections'], isPopular: false, processingDays: 2 }
    ]
  },
  {
    name: 'Miro Team', slug: 'miro', category: 'productivity',
    description: 'Quadro branco colaborativo online para brainstorming, diagramas e workshops.',
    color: '#FFD02F', imageUrl: 'https://www.google.com/s2/favicons?domain=miro.com&sz=128',
    isFeatured: false, priority: 72,
    keywords: ['miro','quadro','colaboração','brainstorming'],
    plans: [
      { name: 'Starter', description: '3 boards editáveis', priceUSD: 10.00, features: ['3 boards editáveis','Visitors ilimitados','Templates premium'], isPopular: false, processingDays: 1 },
      { name: 'Business', description: 'Boards ilimitados', priceUSD: 20.00, features: ['Boards ilimitados','SSO','Exportação avançada','Analytics'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Evernote Personal', slug: 'evernote', category: 'productivity',
    description: 'Notas inteligentes, organização e sincronização em todos os dispositivos.',
    color: '#00A82D', imageUrl: 'https://www.google.com/s2/favicons?domain=evernote.com&sz=128',
    isFeatured: false, priority: 68,
    keywords: ['evernote','notas','produtividade','organização'],
    plans: [
      { name: 'Personal', description: 'Notas ilimitadas', priceUSD: 10.99, features: ['Notas ilimitadas','Acesso offline','Pesquisa PDFs','Sincronização'], isPopular: true, processingDays: 1 }
    ]
  },

  // ==========================================================
  // DEVELOPER TOOLS
  // ==========================================================
  {
    name: 'GitHub Pro', slug: 'github-pro', category: 'developer',
    description: 'GitHub Pro com Copilot, repositórios privados ilimitados e Actions avançadas.',
    color: '#24292F', imageUrl: 'https://www.google.com/s2/favicons?domain=github.com&sz=128',
    isFeatured: false, priority: 88,
    keywords: ['github','git','programação','código'],
    plans: [
      { name: 'Pro', description: '1 dev, recursos avançados', priceUSD: 4.00, features: ['Repos privados ilimitados','Pages e Wikis','GitHub Actions 3000 min','Advanced insights'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'GitHub Copilot', slug: 'github-copilot', category: 'developer',
    description: 'Assistente de IA para programadores integrado no VS Code, JetBrains e todos os IDEs.',
    color: '#24292F', imageUrl: 'https://www.google.com/s2/favicons?domain=github.com&sz=128',
    isFeatured: false, priority: 90,
    keywords: ['github','copilot','programação','inteligencia artificial','código'],
    plans: [
      { name: 'Individual', description: '1 dev, sugestões ilimitadas', priceUSD: 10.00, features: ['Sugestões em tempo real','Chat com IA','Completação de código','Todos os IDEs'], isPopular: true, processingDays: 1 },
      { name: 'Business', description: 'Para equipas', priceUSD: 19.00, features: ['Políticas empresa','Exclusão código público','Auditoria logs','Suporte prioritário'], isPopular: false, processingDays: 1 }
    ]
  },
  {
    name: 'Vercel Pro', slug: 'vercel-pro', category: 'developer',
    description: 'Deploy de Next.js e frontend com edge network global e preview deployments.',
    color: '#000000', imageUrl: 'https://www.google.com/s2/favicons?domain=vercel.com&sz=128',
    isFeatured: false, priority: 85,
    keywords: ['vercel','deploy','nextjs','hosting'],
    plans: [
      { name: 'Pro', description: 'Performance e colaboração', priceUSD: 20.00, features: ['Deploys ilimitados','Edge Functions','Analytics avançado','Colaboração equipa'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Netlify Pro', slug: 'netlify-pro', category: 'developer',
    description: 'Hosting web com deploy automático via Git, forms e funções serverless.',
    color: '#00C7B7', imageUrl: 'https://www.google.com/s2/favicons?domain=netlify.com&sz=128',
    isFeatured: false, priority: 80,
    keywords: ['netlify','hosting','deploy','serverless'],
    plans: [
      { name: 'Pro', description: 'Funcionalidades avançadas', priceUSD: 19.00, features: ['3 membros','Analytics','Forms avançados','Identity management'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'MongoDB Atlas', slug: 'mongodb-atlas', category: 'developer',
    description: 'Base de dados NoSQL na nuvem gerida com escalabilidade automática e backups.',
    color: '#00ED64', imageUrl: 'https://www.google.com/s2/favicons?domain=mongodb.com&sz=128',
    isFeatured: false, priority: 78,
    keywords: ['mongodb','database','nosql','cloud'],
    plans: [
      { name: 'M10 Dedicated', description: 'Cluster dedicado básico', priceUSD: 57.00, features: ['Cluster dedicado','Auto-scaling','Backups automáticos','Monitoring avançado'], isPopular: true, processingDays: 2 }
    ]
  },
  {
    name: 'Supabase Pro', slug: 'supabase', category: 'developer',
    description: 'Alternativa open-source ao Firebase com PostgreSQL, Auth e Storage.',
    color: '#3ECF8E', imageUrl: 'https://www.google.com/s2/favicons?domain=supabase.com&sz=128',
    isFeatured: false, priority: 80,
    keywords: ['supabase','database','postgresql','firebase','backend'],
    plans: [
      { name: 'Pro', description: 'Para apps em produção', priceUSD: 25.00, features: ['8GB RAM DB','250GB storage','Daily backups','Email support'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Cloudflare Pro', slug: 'cloudflare-pro', category: 'developer',
    description: 'CDN, DDoS protection, WAF e performance web para qualquer website.',
    color: '#F38020', imageUrl: 'https://www.google.com/s2/favicons?domain=cloudflare.com&sz=128',
    isFeatured: false, priority: 82,
    keywords: ['cloudflare','cdn','segurança','performance','ddos'],
    plans: [
      { name: 'Pro', description: 'Performance e segurança avançada', priceUSD: 20.00, features: ['WAF avançado','CDN global','DDoS protection','Mobile optimization','SSL avançado'], isPopular: true, processingDays: 2 }
    ]
  },
  {
    name: 'JetBrains All Products', slug: 'jetbrains', category: 'developer',
    description: 'IntelliJ IDEA, PyCharm, WebStorm, GoLand — todos os IDEs JetBrains num plano.',
    color: '#000000', imageUrl: 'https://www.google.com/s2/favicons?domain=jetbrains.com&sz=128',
    isFeatured: false, priority: 78,
    keywords: ['jetbrains','ide','intellij','programação'],
    plans: [
      { name: 'All Products', description: 'Todos os IDEs JetBrains', priceUSD: 24.90, features: ['Todos os IDEs JetBrains','AI Assistant','Git integrado','Suporte profissional'], isPopular: true, processingDays: 2 }
    ]
  },
  {
    name: 'Postman Pro', slug: 'postman', category: 'developer',
    description: 'Plataforma de desenvolvimento de API com testes automatizados e documentação.',
    color: '#FF6C37', imageUrl: 'https://www.google.com/s2/favicons?domain=postman.com&sz=128',
    isFeatured: false, priority: 75,
    keywords: ['postman','api','testing','desenvolvimento'],
    plans: [
      { name: 'Basic', description: '3 membros', priceUSD: 14.00, features: ['API testing','Collections partilhadas','25 mock servers','Monitoring'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Sentry Team', slug: 'sentry', category: 'developer',
    description: 'Monitorização de erros em tempo real para aplicações web e mobile.',
    color: '#362D59', imageUrl: 'https://www.google.com/s2/favicons?domain=sentry.io&sz=128',
    isFeatured: false, priority: 72,
    keywords: ['sentry','erros','monitorização','debugging'],
    plans: [
      { name: 'Team', description: 'Monitorização avançada', priceUSD: 26.00, features: ['50K erros/mês','Performance monitoring','Releases tracking','Alertas avançados'], isPopular: true, processingDays: 1 }
    ]
  },

  // ==========================================================
  // MARKETING & SEO
  // ==========================================================
  {
    name: 'Semrush Pro', slug: 'semrush', category: 'marketing',
    description: 'SEO, pesquisa de keywords, análise competitiva e auditoria de sites.',
    color: '#FF642D', imageUrl: 'https://www.google.com/s2/favicons?domain=semrush.com&sz=128',
    isFeatured: false, priority: 82,
    keywords: ['semrush','seo','keywords','marketing'],
    plans: [
      { name: 'Pro', description: '5 projetos, 500 keywords', priceUSD: 69.99, features: ['5 projetos','500 keywords tracking','Pesquisa competitiva','Auditoria site'], isPopular: true, processingDays: 2 }
    ]
  },
  {
    name: 'Ahrefs Starter', slug: 'ahrefs', category: 'marketing',
    description: 'A ferramenta de SEO mais poderosa com análise de backlinks e keywords.',
    color: '#FF7043', imageUrl: 'https://www.google.com/s2/favicons?domain=ahrefs.com&sz=128',
    isFeatured: false, priority: 80,
    keywords: ['ahrefs','seo','backlinks','keywords'],
    plans: [
      { name: 'Starter', description: 'Funcionalidades SEO essenciais', priceUSD: 29.00, features: ['Site Explorer','Keywords Explorer','Site Audit 5000 créditos','Rank Tracker 25 keywords'], isPopular: true, processingDays: 2 }
    ]
  },
  {
    name: 'Mailchimp Standard', slug: 'mailchimp', category: 'marketing',
    description: 'Email marketing com automações, landing pages, relatórios e CRM integrado.',
    color: '#FFE01B', imageUrl: 'https://www.google.com/s2/favicons?domain=mailchimp.com&sz=128',
    isFeatured: false, priority: 78,
    keywords: ['mailchimp','email','marketing','automação'],
    plans: [
      { name: 'Essentials', description: 'Até 500 contactos', priceUSD: 13.00, features: ['3 audiences','Email templates','A/B testing','Custom domains'], isPopular: false, processingDays: 1 },
      { name: 'Standard', description: 'Automações avançadas', priceUSD: 20.00, features: ['5 audiences','Automações avançadas','Analytics','Custom templates'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Hootsuite Professional', slug: 'hootsuite', category: 'marketing',
    description: 'Gestão de redes sociais com agendamento, análise e inbox unificado.',
    color: '#143059', imageUrl: 'https://www.google.com/s2/favicons?domain=hootsuite.com&sz=128',
    isFeatured: false, priority: 75,
    keywords: ['hootsuite','redes sociais','agendamento','marketing'],
    plans: [
      { name: 'Professional', description: '1 utilizador, 10 perfis', priceUSD: 49.99, features: ['10 perfis sociais','Agendamento ilimitado','Relatórios básicos','Inbox unificado'], isPopular: true, processingDays: 2 }
    ]
  },
  {
    name: 'Buffer Essentials', slug: 'buffer', category: 'marketing',
    description: 'Agendamento de publicações nas redes sociais de forma simples e eficaz.',
    color: '#2B9DC7', imageUrl: 'https://www.google.com/s2/favicons?domain=buffer.com&sz=128',
    isFeatured: false, priority: 72,
    keywords: ['buffer','redes sociais','agendamento','marketing'],
    plans: [
      { name: 'Essentials', description: 'Canais ilimitados', priceUSD: 6.00, features: ['Canais ilimitados','100 posts agendados','Análise básica','Link in Bio'], isPopular: true, processingDays: 1 }
    ]
  },

  // ==========================================================
  // SEGURANÇA
  // ==========================================================
  {
    name: '1Password', slug: '1password', category: 'security',
    description: 'O gestor de passwords mais seguro com Watchtower, Travel Mode e preenchimento auto.',
    color: '#1A8CFF', imageUrl: 'https://www.google.com/s2/favicons?domain=1password.com&sz=128',
    isFeatured: false, priority: 82,
    keywords: ['1password','passwords','segurança','gestor'],
    plans: [
      { name: 'Individual', description: '1 utilizador', priceUSD: 2.99, features: ['Passwords ilimitadas','Watchtower','Travel Mode','Autofill'], isPopular: true, processingDays: 1 },
      { name: 'Families', description: '5 membros', priceUSD: 4.99, features: ['5 membros','Cofres partilhados','Permissões avançadas','Recuperação conta'], isPopular: false, processingDays: 1 }
    ]
  },
  {
    name: 'LastPass Premium', slug: 'lastpass', category: 'security',
    description: 'Gestor de passwords seguro com partilha, MFA avançado e dark web monitoring.',
    color: '#D32D27', imageUrl: 'https://www.google.com/s2/favicons?domain=lastpass.com&sz=128',
    isFeatured: false, priority: 78,
    keywords: ['lastpass','passwords','segurança','mfa'],
    plans: [
      { name: 'Premium', description: '1 utilizador tudo incluído', priceUSD: 3.00, features: ['Passwords ilimitadas','MFA avançado','Partilha 1-para-1','Dark web monitor'], isPopular: true, processingDays: 1 },
      { name: 'Families', description: '6 utilizadores', priceUSD: 4.00, features: ['6 utilizadores','Passwords ilimitadas','Dashboard familiar','Partilha ilimitada'], isPopular: false, processingDays: 1 }
    ]
  },
  {
    name: 'Bitwarden Premium', slug: 'bitwarden', category: 'security',
    description: 'Gestor de passwords open-source mais seguro com auditoria de segurança e MFA.',
    color: '#175DDC', imageUrl: 'https://www.google.com/s2/favicons?domain=bitwarden.com&sz=128',
    isFeatured: false, priority: 75,
    keywords: ['bitwarden','passwords','open source','segurança'],
    plans: [
      { name: 'Premium', description: '1 utilizador premium', priceUSD: 1.00, features: ['Passwords ilimitadas','Gerador avançado','Reports de saúde','TOTP autenticador'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Malwarebytes Premium', slug: 'malwarebytes', category: 'security',
    description: 'Proteção antivírus e anti-malware em tempo real com anti-ransomware.',
    color: '#00C4E0', imageUrl: 'https://www.google.com/s2/favicons?domain=malwarebytes.com&sz=128',
    isFeatured: false, priority: 72,
    keywords: ['malwarebytes','antivirus','segurança','malware'],
    plans: [
      { name: 'Premium', description: '1 dispositivo', priceUSD: 3.75, features: ['Proteção em tempo real','Anti-ransomware','Anti-exploit','Scan agendado'], isPopular: true, processingDays: 1 },
      { name: 'Premium + Privacy', description: '5 dispositivos + VPN', priceUSD: 6.67, features: ['5 dispositivos','VPN incluída','Proteção completa','Privacy cleaner'], isPopular: false, processingDays: 1 }
    ]
  },
  {
    name: 'Norton 360', slug: 'norton-360', category: 'security',
    description: 'Proteção completa com antivírus, VPN, gestor de passwords e dark web monitoring.',
    color: '#F7B100', imageUrl: 'https://www.google.com/s2/favicons?domain=norton.com&sz=128',
    isFeatured: false, priority: 70,
    keywords: ['norton','antivirus','vpn','segurança'],
    plans: [
      { name: 'Standard', description: '1 dispositivo completo', priceUSD: 4.99, features: ['Antivírus avançado','VPN incluída','Dark web monitoring','Cloud backup 10GB'], isPopular: false, processingDays: 1 },
      { name: 'Deluxe', description: '5 dispositivos', priceUSD: 8.33, features: ['5 dispositivos','VPN ilimitada','Parental control','Dark web monitoring'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Dashlane Premium', slug: 'dashlane', category: 'security',
    description: 'Gestor de passwords com VPN integrada e monitoramento proativo de segurança.',
    color: '#00D55B', imageUrl: 'https://www.google.com/s2/favicons?domain=dashlane.com&sz=128',
    isFeatured: false, priority: 68,
    keywords: ['dashlane','passwords','vpn','segurança'],
    plans: [
      { name: 'Premium', description: '1 utilizador + VPN', priceUSD: 4.99, features: ['Passwords ilimitadas','VPN incluída','Dark web alerts','Autofill avançado'], isPopular: true, processingDays: 1 }
    ]
  },

  // ==========================================================
  // SOCIAL & MEDIA
  // ==========================================================
  {
    name: 'X Premium (Twitter)', slug: 'x-premium', category: 'social',
    description: 'X Premium com checkmark azul, edição de posts, prioridade no algoritmo e Creator monetização.',
    color: '#000000', imageUrl: 'https://www.google.com/s2/favicons?domain=twitter.com&sz=128',
    isFeatured: false, priority: 80,
    keywords: ['twitter','x','social','premium','checkmark'],
    plans: [
      { name: 'Premium', description: 'Checkmark + funcionalidades extra', priceUSD: 8.00, features: ['Checkmark verificado','Editar posts','Posts mais longos','Prioridade algoritmo'], isPopular: false, processingDays: 1 },
      { name: 'Premium+', description: 'Creator monetização', priceUSD: 16.00, features: ['Tudo do Premium','Creator Ads Revenue','Subscriptions','Visibilidade máxima'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Reddit Premium', slug: 'reddit-premium', category: 'social',
    description: 'Reddit sem anúncios, avatares exclusivos e 700 Coins mensais.',
    color: '#FF4500', imageUrl: 'https://www.google.com/s2/favicons?domain=reddit.com&sz=128',
    isFeatured: false, priority: 72,
    keywords: ['reddit','premium','social','comunidade'],
    plans: [
      { name: 'Premium', description: 'Sem anúncios + Coins', priceUSD: 8.99, features: ['Sem anúncios','700 Coins/mês','r/lounge acesso','Avatar exclusivo'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Medium Member', slug: 'medium', category: 'social',
    description: 'Acesso ilimitado a todos os artigos do Medium sem paywall com leitura offline.',
    color: '#000000', imageUrl: 'https://www.google.com/s2/favicons?domain=medium.com&sz=128',
    isFeatured: false, priority: 68,
    keywords: ['medium','artigos','leitura','escrita'],
    plans: [
      { name: 'Member', description: 'Acesso ilimitado', priceUSD: 5.00, features: ['Artigos ilimitados','Leitura offline','Histórias curadas','Suporte aos escritores'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Patreon Pro', slug: 'patreon', category: 'social',
    description: 'Plataforma de subscrição para criadores de conteúdo monetizarem os seus fãs.',
    color: '#FF424D', imageUrl: 'https://www.google.com/s2/favicons?domain=patreon.com&sz=128',
    isFeatured: false, priority: 70,
    keywords: ['patreon','criadores','subscrição','conteúdo'],
    plans: [
      { name: 'Pro (Criador)', description: 'Para criadores de conteúdo', priceUSD: 12.00, features: ['Análises avançadas','Membership tiers','Integração Discord','Suporte prioritário'], isPopular: true, processingDays: 1 }
    ]
  },

  // ==========================================================
  // BUSINESS TOOLS
  // ==========================================================
  {
    name: 'Stripe', slug: 'stripe', category: 'business',
    description: 'Infraestrutura de pagamentos online com anti-fraude Radar e dashboard completo.',
    color: '#635BFF', imageUrl: 'https://www.google.com/s2/favicons?domain=stripe.com&sz=128',
    isFeatured: false, priority: 82,
    keywords: ['stripe','pagamentos','ecommerce','fintech'],
    plans: [
      { name: 'Standard', description: 'Apenas por transação', priceUSD: 49.99, features: ['2.9% + $0.30/transação','Dashboard completo','Webhooks','Anti-fraude Radar'], isPopular: true, processingDays: 3 }
    ]
  },
  {
    name: 'HubSpot Starter', slug: 'hubspot', category: 'business',
    description: 'CRM, marketing, vendas e suporte ao cliente tudo numa plataforma.',
    color: '#FF7A59', imageUrl: 'https://www.google.com/s2/favicons?domain=hubspot.com&sz=128',
    isFeatured: false, priority: 78,
    keywords: ['hubspot','crm','marketing','vendas'],
    plans: [
      { name: 'Starter CRM', description: 'CRM + Marketing básico', priceUSD: 20.00, features: ['CRM ilimitado','Email marketing','Forms','Live chat'], isPopular: true, processingDays: 2 }
    ]
  },
  {
    name: 'DocuSign', slug: 'docusign', category: 'business',
    description: 'Assinatura digital de documentos legalmente vinculante em qualquer dispositivo.',
    color: '#FFBC10', imageUrl: 'https://www.google.com/s2/favicons?domain=docusign.com&sz=128',
    isFeatured: false, priority: 75,
    keywords: ['docusign','assinatura','documentos','legal'],
    plans: [
      { name: 'Personal', description: '5 envelopes/mês', priceUSD: 10.00, features: ['5 envelopes/mês','Assinatura básica','Mobile app','Audit trail'], isPopular: false, processingDays: 1 },
      { name: 'Standard', description: 'Envelopes ilimitados', priceUSD: 25.00, features: ['Envelopes ilimitados','Campos avançados','Templates','Reminder emails'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Zendesk Support', slug: 'zendesk', category: 'business',
    description: 'Plataforma de suporte ao cliente com tickets, chat, knowledge base e automação.',
    color: '#03363D', imageUrl: 'https://www.google.com/s2/favicons?domain=zendesk.com&sz=128',
    isFeatured: false, priority: 72,
    keywords: ['zendesk','suporte','cliente','helpdesk'],
    plans: [
      { name: 'Suite Team', description: 'Suporte omnicanal', priceUSD: 55.00, features: ['Email, chat, voz','Tickets ilimitados','Relatórios','Apps iOS e Android'], isPopular: true, processingDays: 2 }
    ]
  },
  {
    name: 'Salesforce Essentials', slug: 'salesforce', category: 'business',
    description: 'CRM #1 do mundo para gerir clientes, vendas e processos de negócio.',
    color: '#00A1E0', imageUrl: 'https://www.google.com/s2/favicons?domain=salesforce.com&sz=128',
    isFeatured: false, priority: 75,
    keywords: ['salesforce','crm','vendas','empresas'],
    plans: [
      { name: 'Starter Suite', description: 'CRM básico', priceUSD: 25.00, features: ['CRM básico','Gestão de leads','Email integrado','App mobile'], isPopular: true, processingDays: 2 }
    ]
  },
  {
    name: 'FreshBooks', slug: 'freshbooks', category: 'business',
    description: 'Software de contabilidade e faturação para freelancers e pequenas empresas.',
    color: '#1CA9C9', imageUrl: 'https://www.google.com/s2/favicons?domain=freshbooks.com&sz=128',
    isFeatured: false, priority: 68,
    keywords: ['freshbooks','contabilidade','faturação','freelancer'],
    plans: [
      { name: 'Lite', description: 'Até 5 clientes', priceUSD: 17.00, features: ['5 clientes ativos','Faturas ilimitadas','Despesas tracking','App mobile'], isPopular: false, processingDays: 1 },
      { name: 'Plus', description: 'Até 50 clientes', priceUSD: 30.00, features: ['50 clientes ativos','Propostas ilimitadas','Faturação automática','Relatórios financeiros'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Xero', slug: 'xero', category: 'business',
    description: 'Software de contabilidade cloud com reconciliação bancária automática.',
    color: '#13B5EA', imageUrl: 'https://www.google.com/s2/favicons?domain=xero.com&sz=128',
    isFeatured: false, priority: 70,
    keywords: ['xero','contabilidade','financas','empresas'],
    plans: [
      { name: 'Starter', description: '20 faturas + 5 contas', priceUSD: 29.00, features: ['20 faturas/mês','5 contas bancárias','1 utilizador','Reconciliação auto'], isPopular: false, processingDays: 1 },
      { name: 'Standard', description: 'Faturação ilimitada', priceUSD: 46.00, features: ['Faturas ilimitadas','Contas ilimitadas','Payroll básico','Relatórios completos'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Intercom Essential', slug: 'intercom', category: 'business',
    description: 'Chat ao vivo e suporte ao cliente com IA Fin para resoluções automáticas.',
    color: '#1F8DED', imageUrl: 'https://www.google.com/s2/favicons?domain=intercom.com&sz=128',
    isFeatured: false, priority: 68,
    keywords: ['intercom','chat','suporte','cliente'],
    plans: [
      { name: 'Essential', description: 'Chat ao vivo básico', priceUSD: 39.00, features: ['Live chat','Inbox partilhada','Fin IA básico','iOS e Android'], isPopular: true, processingDays: 2 }
    ]
  },

  // ==========================================================
  // SAÚDE & BEM-ESTAR
  // ==========================================================
  {
    name: 'Headspace', slug: 'headspace', category: 'health',
    description: 'Meditação guiada, mindfulness, sono e gestão de stress com programas estruturados.',
    color: '#F47D31', imageUrl: 'https://www.google.com/s2/favicons?domain=headspace.com&sz=128',
    isFeatured: false, priority: 75,
    keywords: ['headspace','meditação','mindfulness','bem-estar'],
    plans: [
      { name: 'Headspace', description: 'Meditação completa', priceUSD: 12.99, features: ['500+ meditações','Sono e relaxamento','Mindfulness diário','Focus programs'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Calm Premium', slug: 'calm', category: 'health',
    description: 'Meditação, sono e relaxamento com Sleep Stories narradas por celebridades.',
    color: '#4D9EF8', imageUrl: 'https://www.google.com/s2/favicons?domain=calm.com&sz=128',
    isFeatured: false, priority: 72,
    keywords: ['calm','meditação','sono','bem-estar'],
    plans: [
      { name: 'Calm Premium', description: 'Acesso ilimitado', priceUSD: 14.99, features: ['Daily Calm meditação','Sleep Stories','Músicas calmantes','Exercícios respiração'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'MyFitnessPal Premium', slug: 'myfitnesspal', category: 'health',
    description: 'Rastreamento de calorias e exercício com análise nutricional e planos personalizados.',
    color: '#0094FF', imageUrl: 'https://www.google.com/s2/favicons?domain=myfitnesspal.com&sz=128',
    isFeatured: false, priority: 68,
    keywords: ['myfitnesspal','fitness','calorias','nutrição'],
    plans: [
      { name: 'Premium', description: 'Análise nutricional avançada', priceUSD: 9.99, features: ['Diário de nutrição avançado','Planos de refeição','Sem anúncios','Análise macro'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Peloton App', slug: 'peloton', category: 'health',
    description: 'Aulas de fitness ao vivo e on-demand de ciclismo, yoga, força e meditação.',
    color: '#D2001A', imageUrl: 'https://www.google.com/s2/favicons?domain=onepeloton.com&sz=128',
    isFeatured: false, priority: 65,
    keywords: ['peloton','fitness','treino','cycling'],
    plans: [
      { name: 'App One', description: 'Acesso básico', priceUSD: 12.99, features: ['Aulas ao vivo e on-demand','Cycling, Running, Yoga','Força e Meditação','App mobile'], isPopular: true, processingDays: 1 }
    ]
  },

  // ==========================================================
  // LIVROS & ÁUDIO
  // ==========================================================
  {
    name: 'Audible Premium Plus', slug: 'audible', category: 'books',
    description: 'Audiobooks, podcasts originais e Plus Catalog ilimitado da Amazon.',
    color: '#F8991C', imageUrl: 'https://www.google.com/s2/favicons?domain=audible.com&sz=128',
    isFeatured: false, priority: 78,
    keywords: ['audible','audiobooks','livros','amazon'],
    plans: [
      { name: 'Plus', description: 'Plus Catalog ilimitado', priceUSD: 7.95, features: ['Plus Catalog ilimitado','Originals','Podcasts','Rollover créditos'], isPopular: false, processingDays: 1 },
      { name: 'Premium Plus', description: '1 crédito/mês + Plus', priceUSD: 14.95, features: ['1 crédito/mês','Plus Catalog','Originals exclusivos','Rollover créditos'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Scribd', slug: 'scribd', category: 'books',
    description: 'Livros, audiobooks, artigos e documentos ilimitados numa só subscrição.',
    color: '#1E7B85', imageUrl: 'https://www.google.com/s2/favicons?domain=scribd.com&sz=128',
    isFeatured: false, priority: 70,
    keywords: ['scribd','livros','audiobooks','leitura'],
    plans: [
      { name: 'Scribd', description: 'Leitura ilimitada', priceUSD: 11.99, features: ['Livros ilimitados','Audiobooks ilimitados','Revistas e artigos','Offline reading'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Blinkist Premium', slug: 'blinkist', category: 'books',
    description: 'Resumos de 15 minutos dos melhores livros de não-ficção em texto e áudio.',
    color: '#9CC432', imageUrl: 'https://www.google.com/s2/favicons?domain=blinkist.com&sz=128',
    isFeatured: false, priority: 65,
    keywords: ['blinkist','resumos','livros','aprendizagem'],
    plans: [
      { name: 'Premium', description: 'Acesso ilimitado', priceUSD: 14.99, features: ['6000+ livros resumidos','Audio e texto','Offline access','Modo ao vivo'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Kindle Unlimited', slug: 'kindle-unlimited', category: 'books',
    description: 'Acesso ilimitado a mais de 3 milhões de e-books e audiobooks da Amazon.',
    color: '#232F3E', imageUrl: 'https://www.google.com/s2/favicons?domain=amazon.com&sz=128',
    isFeatured: false, priority: 72,
    keywords: ['kindle','ebooks','amazon','leitura'],
    plans: [
      { name: 'Unlimited', description: '3M+ ebooks ilimitados', priceUSD: 9.99, features: ['3M+ e-books','Audiobooks incluídos','Sem publicidade','10 empréstimos simultâneos'], isPopular: true, processingDays: 1 }
    ]
  },

  // ==========================================================
  // FINANÇAS
  // ==========================================================
  {
    name: 'Revolut Premium', slug: 'revolut-premium', category: 'finance',
    description: 'Conta bancária digital com câmbios interbancários, seguro viagem e cashback.',
    color: '#0075EB', imageUrl: 'https://www.google.com/s2/favicons?domain=revolut.com&sz=128',
    isFeatured: false, priority: 78,
    keywords: ['revolut','banco','fintech','câmbio'],
    plans: [
      { name: 'Premium', description: 'Conta premium completa', priceUSD: 9.99, features: ['Câmbio interbancário','Seguro viagem','Cashback 1%','LoungeKey 1/mês'], isPopular: true, processingDays: 2 },
      { name: 'Metal', description: 'Conta metal exclusiva', priceUSD: 16.99, features: ['Cashback 1% global','Seguro premium','LoungeKey ilimitado','Cartão metal'], isPopular: false, processingDays: 2 }
    ]
  },
  {
    name: 'Wise Multi-Currency', slug: 'wise', category: 'finance',
    description: 'Conta multi-divisa com transferências internacionais ao custo real de câmbio.',
    color: '#00B9FF', imageUrl: 'https://www.google.com/s2/favicons?domain=wise.com&sz=128',
    isFeatured: false, priority: 75,
    keywords: ['wise','transferência','câmbio','internacional'],
    plans: [
      { name: 'Conta Multi-Divisa', description: 'Taxa real de câmbio', priceUSD: 9.00, features: ['40+ moedas','Câmbio real','Cartão Wise','Receber como local'], isPopular: true, processingDays: 2 }
    ]
  },

  // ==========================================================
  // SERVIÇOS POPULARES EM MOÇAMBIQUE
  // ==========================================================
  {
    name: 'YouTube Premium', slug: 'youtube-premium-mz', category: 'streaming',
    description: 'YouTube sem anúncios, downloads offline e YouTube Music incluído. Perfeito para poupar dados móveis em Moçambique.',
    color: '#FF0000', imageUrl: 'https://www.google.com/s2/favicons?domain=youtube.com&sz=128',
    isFeatured: true, priority: 98,
    keywords: ['youtube','video','google','sem anuncios','premium'],
    plans: [
      { name: 'Individual', description: 'Sem anúncios + YouTube Music', priceUSD: 13.99, features: ['Sem anúncios','Downloads offline','YouTube Music','Background play','4K HDR'], isPopular: true, processingDays: 1 },
      { name: 'Família (até 5)', description: 'Plano familiar 5 membros', priceUSD: 22.99, features: ['5 membros da família','Sem anúncios','YouTube Music','Downloads offline','Gestão parental'], isPopular: false, processingDays: 1 }
    ]
  },
  {
    name: 'Canva Pro', slug: 'canva-pro-mz', category: 'software',
    description: 'Design profissional para redes sociais, apresentações e marketing. Essencial para negócios em Moçambique.',
    color: '#00C4CC', imageUrl: 'https://www.google.com/s2/favicons?domain=canva.com&sz=128',
    isFeatured: true, priority: 97,
    keywords: ['canva','design','marketing','redes sociais','criação'],
    plans: [
      { name: 'Pro Anual', description: '100GB + templates premium', priceUSD: 14.99, features: ['100GB armazenamento','100M+ templates','Remoção de fundo','Marca personalizada','Agendamento redes sociais'], isPopular: true, processingDays: 1 },
      { name: 'Equipa (5)', description: '5 membros + colaboração', priceUSD: 29.99, features: ['5 utilizadores','Espaço partilhado','Brand kit avançado','Comentários em tempo real','Relatórios de uso'], isPopular: false, processingDays: 1 }
    ]
  },
  {
    name: 'Shopify Basic', slug: 'shopify-basic', category: 'ecommerce',
    description: 'Crie a sua loja online e venda em todo o mundo a partir de Moçambique.',
    color: '#96BF48', imageUrl: 'https://www.google.com/s2/favicons?domain=shopify.com&sz=128',
    isFeatured: true, priority: 88,
    keywords: ['shopify','loja online','ecommerce','venda','negocio'],
    plans: [
      { name: 'Basic', description: '2 contas staff + relatórios', priceUSD: 29.00, features: ['Loja online completa','2 contas staff','Relatórios básicos','24/7 suporte','Vendas ilimitadas'], isPopular: true, processingDays: 2 },
      { name: 'Shopify', description: '5 contas staff + relatórios pro', priceUSD: 49.99, features: ['5 contas staff','Relatórios profissionais','Taxas de cartão reduzidas','Gift cards','Recuperação de carrinho'], isPopular: false, processingDays: 2 }
    ]
  },
  {
    name: 'Zoom Pro', slug: 'zoom-pro', category: 'productivity',
    description: 'Reuniões ilimitadas, webinars e colaboração remota para empresas moçambicanas.',
    color: '#2D8CFF', imageUrl: 'https://www.google.com/s2/favicons?domain=zoom.us&sz=128',
    isFeatured: false, priority: 85,
    keywords: ['zoom','reuniões','videochamada','webinar','remoto'],
    plans: [
      { name: 'Pro', description: '30h reuniões, 100 participantes', priceUSD: 13.33, features: ['Reuniões ilimitadas','100 participantes','30h por reunião','Gravação na cloud 5GB','Relatórios avançados'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Fiverr Pro', slug: 'fiverr-pro', category: 'business',
    description: 'Contrate freelancers internacionais para o seu negócio em Moçambique ou venda os seus serviços globalmente.',
    color: '#1DBF73', imageUrl: 'https://www.google.com/s2/favicons?domain=fiverr.com&sz=128',
    isFeatured: false, priority: 80,
    keywords: ['fiverr','freelancer','trabalho','negocio','remoto'],
    plans: [
      { name: 'Pro Membership', description: 'Acesso a freelancers verificados', priceUSD: 19.99, features: ['Freelancers Pro verificados','Suporte prioritário','Gestor de conta dedicado','Pagamentos seguros','NDA incluído'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'LinkedIn Premium', slug: 'linkedin-premium', category: 'business',
    description: 'Expanda a sua rede profissional, encontre emprego e feche negócios internacionais de Moçambique.',
    color: '#0A66C2', imageUrl: 'https://www.google.com/s2/favicons?domain=linkedin.com&sz=128',
    isFeatured: true, priority: 92,
    keywords: ['linkedin','emprego','negocio','networking','carreira'],
    plans: [
      { name: 'Career', description: 'Candidatos premium', priceUSD: 29.99, features: ['InMail 5 créditos/mês','Ver quem viu o seu perfil','Insights de candidaturas','Cursos LinkedIn Learning','Badge Premium'], isPopular: true, processingDays: 1 },
      { name: 'Business', description: 'Networking ilimitado', priceUSD: 49.99, features: ['InMail 15 créditos/mês','Insights empresariais','Pesquisa ilimitada','CRM LinkedIn','Análise de concorrência'], isPopular: false, processingDays: 1 }
    ]
  },
  {
    name: 'Grammarly Premium', slug: 'grammarly-premium', category: 'productivity',
    description: 'Escreva em inglês profissional perfeito. Essencial para comunicação internacional nos negócios.',
    color: '#15C39A', imageUrl: 'https://www.google.com/s2/favicons?domain=grammarly.com&sz=128',
    isFeatured: false, priority: 78,
    keywords: ['grammarly','inglês','escrita','correção','profissional'],
    plans: [
      { name: 'Premium', description: 'Correções avançadas + estilo', priceUSD: 12.00, features: ['Correção gramatical avançada','Detetor de plágio','Sugestões de estilo','Clareza e concisão','Integração email/Word'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Notion Plus', slug: 'notion-plus', category: 'productivity',
    description: 'Organize o seu negócio, projetos e notas numa só plataforma. Usado por startups africanas.',
    color: '#000000', imageUrl: 'https://www.google.com/s2/favicons?domain=notion.so&sz=128',
    isFeatured: false, priority: 76,
    keywords: ['notion','produtividade','notas','projeto','organização'],
    plans: [
      { name: 'Plus', description: 'Ilimitado + guests', priceUSD: 10.00, features: ['Blocos ilimitados','Guests ilimitados','Histórico 30 dias','Upload ficheiros','API acesso'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Udemy Business', slug: 'udemy-business', category: 'education',
    description: 'Aprenda habilidades técnicas e de negócios em português e inglês para avançar na carreira.',
    color: '#A435F0', imageUrl: 'https://www.google.com/s2/favicons?domain=udemy.com&sz=128',
    isFeatured: true, priority: 90,
    keywords: ['udemy','cursos','aprendizagem','educação','programação'],
    plans: [
      { name: 'Personal Plan', description: 'Cursos ilimitados mensalmente', priceUSD: 16.58, features: ['10.000+ cursos','Certificados incluídos','Acesso offline','Em português e inglês','Atualizações vitalícias'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Google Workspace Business', slug: 'google-workspace-starter', category: 'productivity',
    description: 'Gmail profissional, Google Drive, Meet e Docs para a sua empresa em Moçambique.',
    color: '#4285F4', imageUrl: 'https://www.google.com/s2/favicons?domain=workspace.google.com&sz=128',
    isFeatured: true, priority: 95,
    keywords: ['google workspace','gmail','drive','docs','empresa'],
    plans: [
      { name: 'Starter (por utilizador)', description: '30GB Drive + email @suaempresa.co.mz', priceUSD: 6.00, features: ['Email profissional personalizado','30GB Google Drive','Google Meet ilimitado','Google Docs/Sheets/Slides','Suporte 24/7'], isPopular: true, processingDays: 1 },
      { name: 'Business Standard (por user)', description: '2TB Drive + gravações Meet', priceUSD: 12.00, features: ['2TB Drive por utilizador','Gravações Google Meet','Pesquisa avançada','Vault e eDiscovery','Audit logs'], isPopular: false, processingDays: 1 }
    ]
  },
  {
    name: 'Coursera Plus', slug: 'coursera-plus', category: 'education',
    description: 'Certificações de universidades top mundiais — Johns Hopkins, Google, IBM — acessíveis de Moçambique.',
    color: '#0056D2', imageUrl: 'https://www.google.com/s2/favicons?domain=coursera.org&sz=128',
    isFeatured: true, priority: 91,
    keywords: ['coursera','certificação','universidade','educação','carreira'],
    plans: [
      { name: 'Plus Anual', description: '7.000+ cursos + certificações', priceUSD: 59.00, features: ['7.000+ cursos e especializações','Certificados verificáveis','Universidades top (Google, IBM)','Projetos guiados','Acesso offline'], isPopular: true, processingDays: 1 }
    ]
  },
  {
    name: 'Dropbox Plus', slug: 'dropbox-plus', category: 'cloud',
    description: 'Armazene, partilhe e colabore em ficheiros com 2TB de espaço na nuvem.',
    color: '#0061FF', imageUrl: 'https://www.google.com/s2/favicons?domain=dropbox.com&sz=128',
    isFeatured: false, priority: 74,
    keywords: ['dropbox','cloud','armazenamento','backup','partilha'],
    plans: [
      { name: 'Plus', description: '2TB armazenamento pessoal', priceUSD: 11.99, features: ['2TB armazenamento','Histórico versões 180 dias','Transferências ilimitadas','Recuperar ficheiros apagados','Assinatura eletrónica 3/mês'], isPopular: true, processingDays: 1 }
    ]
  }
];

// ============================================================
// SEED FUNCTION
// ============================================================
async function seedDatabase() {
  try {
    console.log('\n=== MEPAY SEED ===');
    console.log('Conectando ao MongoDB Atlas...');
    await mongoose.connect(MONGODB_URI);
    console.log('Conectado com sucesso!\n');

    // Clear existing data
    const deletedServices = await Service.deleteMany({});
    const deletedAdmins = await User.deleteMany({ role: 'admin' });
    const deletedRates = await ExchangeRate.deleteMany({});
    console.log(`Dados removidos: ${deletedServices.deletedCount} serviços, ${deletedAdmins.deletedCount} admins`);

    // Create admin user
    const adminUser = new User({
      name: 'Administrador MEPAY',
      email: process.env.ADMIN_EMAIL || 'admin@mepay.co.mz',
      password: process.env.ADMIN_PASSWORD || 'MudarEstaPassword123!',
      role: 'admin',
      isActive: true,
      status: 'active',
      isVerified: true,
      phone: '+258 ' + (process.env.EMOLA_NUMERO || '871631824')
    });
    await adminUser.save();
    console.log(`Admin criado: ${adminUser.email}`);

    // Add popularityScore to popular services
    const popularSlugs = ['chatgpt-plus','chatgpt-pro','netflix','spotify-premium','disney-plus','claude-pro','gemini-advanced','canva-pro','starlink-residential','microsoft-365','youtube-premium','xbox-game-pass','playstation-plus'];
    services.forEach((s, i) => {
      if (popularSlugs.includes(s.slug)) {
        s.totalSales = Math.floor(Math.random() * 500) + 100;
        s.views = Math.floor(Math.random() * 5000) + 1000;
        s.clicks = Math.floor(Math.random() * 2000) + 500;
        s.purchases = Math.floor(Math.random() * 200) + 50;
      }
    });

    // Create all services
    let count = 0;
    for (const serviceData of services) {
      try {
        const service = new Service(serviceData);
        await service.save();
        count++;
        process.stdout.write(`\rServicos: ${count}/${services.length} — ${service.name.padEnd(40)}`);
      } catch (err) {
        console.error(`\nERRO ao criar ${serviceData.name}: ${err.message}`);
      }
    }
    console.log('');

    // Create initial exchange rate
    const exchangeRate = new ExchangeRate({
      baseCurrency: 'USD',
      rates: new Map([
        ['MZN', 63.75],
        ['EUR', 0.92],
        ['GBP', 0.79],
        ['ZAR', 18.5],
        ['BRL', 5.2],
        ['AOA', 850],
        ['TZS', 2600]
      ]),
      lastUpdated: new Date(),
      source: 'Manual (seed inicial - Junho 2025)'
    });
    await exchangeRate.save();

    console.log('\n');
    console.log('╔══════════════════════════════════════════╗');
    console.log('║         SEED CONCLUÍDO COM SUCESSO!      ║');
    console.log('╠══════════════════════════════════════════╣');
    console.log(`║  Admin   : ${(process.env.ADMIN_EMAIL || 'admin@mepay.co.mz').padEnd(30)} ║`);
    console.log(`║  Senha   : ${(process.env.ADMIN_PASSWORD || 'MudarEstaPassword123!').padEnd(30)} ║`);
    console.log(`║  Serviços: ${String(count).padEnd(30)} ║`);
    console.log(`║  Taxa USD: 1 USD = 63.75 MZN             ║`);
    console.log('╚══════════════════════════════════════════╝\n');

    process.exit(0);
  } catch (error) {
    console.error('\nERRO FATAL no seed:', error.message);
    if (error.message.includes('authentication')) console.error('Verifique o MONGODB_URI no .env');
    process.exit(1);
  }
}

seedDatabase();