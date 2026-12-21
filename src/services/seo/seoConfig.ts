import { SITE_SOCIAL_IMAGE_ALT, SITE_SOCIAL_IMAGE_PATH } from "@/config/site";
import type { RouteSeoConfig } from "./seo.types";
import { normalizePathname } from "./url";
import feedIndexData from "@/data/feed-index.json";
import type { FeedIndex } from "@/services/feed/feed.types";

const socialImage = {
  imagePath: SITE_SOCIAL_IMAGE_PATH,
  imageAlt: SITE_SOCIAL_IMAGE_ALT,
} as const;

const baseRouteSeoConfigs: RouteSeoConfig[] = [
  {
    path: "/",
    title: "Rádio 88 FM | O Som do Céu em Volta Redonda",
    analyticsTitle: "Home | Rádio 88 FM",
    pageName: "home",
    description:
      "Ouça e assista à Rádio 88 FM ao vivo e conheça nossa história, equipe e programação em Volta Redonda e no Sul Fluminense.",
    indexable: true,
    ...socialImage,
    schemaType: "WebPage",
  },
  {
    path: "/nossa-radio",
    title: "Nossa História | Rádio 88 FM Volta Redonda",
    analyticsTitle: "Nossa Rádio | Rádio 88 FM",
    pageName: "nossa_radio",
    description:
      "Conheça a história da Rádio 88 FM, suas identidades visuais e o legado iniciado em Volta Redonda.",
    indexable: true,
    ...socialImage,
    schemaType: "AboutPage",
  },
  {
    path: "/equipe",
    title: "Equipe e Locutores | Rádio 88 FM",
    analyticsTitle: "Equipe | Rádio 88 FM",
    pageName: "equipe",
    description:
      "Conheça os locutores, comunicadores e profissionais que fazem a programação da Rádio 88 FM.",
    indexable: true,
    ...socialImage,
    schemaType: "AboutPage",
  },
  {
    path: "/programacao",
    title: "Programação da Rádio 88 FM | Horários e Programas",
    analyticsTitle: "Programação | Rádio 88 FM",
    pageName: "programacao",
    description:
      "Confira os horários, programas e apresentadores da programação da Rádio 88 FM em Volta Redonda.",
    indexable: true,
    ...socialImage,
    schemaType: "WebPage",
  },
  {
    path: "/conteudos",
    title: "Conteúdos da Rádio 88 FM | Vídeos e Programas",
    analyticsTitle: "Conteúdos | Rádio 88 FM",
    pageName: "conteudos",
    description: "Assista ao Debate 88, Altar 88, Encerramento de Enquete e Cristo em Nós. Encontre vídeos por tema ou data.",
    indexable: true,
    ...socialImage,
    schemaType: "WebPage",
  },
  {
    path: "/anuncie",
    title: "Anuncie na Rádio 88 FM | Volta Redonda e Região",
    analyticsTitle: "Anuncie | Rádio 88 FM",
    pageName: "anuncie",
    description:
      "Divulgue sua marca na Rádio 88 FM e alcance ouvintes de Volta Redonda e do Sul Fluminense.",
    indexable: true,
    ...socialImage,
    schemaType: "ContactPage",
  },
  {
    path: "/ouvir",
    title: "Ouvir Rádio 88 FM ao Vivo | Som do Céu",
    analyticsTitle: "Ouvir Ao Vivo | Rádio 88 FM",
    pageName: "ouvir_ao_vivo",
    description:
      "Ouça a programação da Rádio 88 FM ao vivo pela internet, direto de Volta Redonda, RJ.",
    indexable: true,
    ...socialImage,
    schemaType: "WebPage",
  },
  {
    path: "/assistir",
    title: "Assistir Rádio 88 FM ao Vivo | Estúdio 88 FM",
    analyticsTitle: "Assistir Ao Vivo | Rádio 88 FM",
    pageName: "assistir_ao_vivo",
    description:
      "Assista à transmissão ao vivo do estúdio da Rádio 88 FM e acompanhe nossa programação.",
    indexable: true,
    ...socialImage,
    schemaType: "WebPage",
  },
  {
    path: "/privacidade",
    title: "Política de Privacidade | Rádio 88 FM e Alexa",
    analyticsTitle: "Privacidade | Rádio 88 FM",
    pageName: "privacidade",
    description: "Conheça a política de privacidade da Rádio 88 FM: site, transmissão ao vivo, Alexa, enquetes, cadastros e seus direitos sobre dados pessoais.",
    indexable: true,
    ...socialImage,
    schemaType: "WebPage",
  },
];

baseRouteSeoConfigs.push({
  path: "/promocoes", title: "Promoções | Rádio 88 FM", analyticsTitle: "Promoções | Rádio 88 FM",
  pageName: "promotions", description: "Consulte as promoções disponíveis da Rádio 88 FM e seus regulamentos. Participe com sua conta de ouvinte.",
  indexable: false, ...socialImage, schemaType: "WebPage",
});
baseRouteSeoConfigs.push({
  path: "/sorteios", title: "Sorteios | Rádio 88 FM", analyticsTitle: "Sorteios | Rádio 88 FM",
  pageName: "sweepstakes", description: "Conheça os sorteios da Rádio 88 FM, confira os prêmios, os períodos de participação e os regulamentos.",
  indexable: true, ...socialImage, schemaType: "WebPage",
});

const feedIndex = feedIndexData as FeedIndex;
const feedSeoConfigs: RouteSeoConfig[] = [
  {
    path: "/feed",
    title: "Feed | Rádio 88 FM",
    analyticsTitle: "Feed | Rádio 88 FM",
    pageName: "feed",
    description: "Acompanhe festas, bastidores e momentos da Rádio 88 FM.",
    indexable: feedIndex.posts.length > 0,
    ...socialImage,
    schemaType: "WebPage",
  },
  ...Array.from({ length: Math.max(0, Math.ceil(feedIndex.posts.length / 12) - 1) }, (_, index) => {
    const page = index + 2;
    return {
      path: `/feed/pagina/${page}`,
      title: `Feed | Página ${page} | Rádio 88 FM`,
      analyticsTitle: `Feed | Página ${page} | Rádio 88 FM`,
      pageName: "feed",
      description: `Mais momentos e histórias da Rádio 88 FM, página ${page}.`,
      indexable: true,
      ...socialImage,
      schemaType: "WebPage" as const,
    };
  }),
  ...feedIndex.posts.map((post) => ({
    path: `/feed/${post.slug}`,
    title: `${post.title} | Rádio 88 FM`,
    analyticsTitle: `${post.title} | Rádio 88 FM`,
    pageName: "feed_article",
    description: post.excerpt,
    indexable: true,
    imagePath: post.cover.url,
    imageAlt: post.cover.alt,
    schemaType: "Article" as const,
    publishedTime: post.publishedAt,
    modifiedTime: post.updatedAt,
  })),
];

export const routeSeoConfigs: RouteSeoConfig[] = [...baseRouteSeoConfigs, ...feedSeoConfigs];

export const notFoundSeoConfig: RouteSeoConfig = {
  path: "/404",
  title: "Página não encontrada | Rádio 88 FM",
  analyticsTitle: "Página não encontrada | Rádio 88 FM",
  pageName: "not_found",
  description: "A página solicitada não foi encontrada no site da Rádio 88 FM.",
  indexable: false,
  ...socialImage,
  schemaType: "WebPage",
};

const routeSeoMap = new Map(routeSeoConfigs.map((route) => [route.path, route]));

export const INDEXABLE_ROUTE_PATHS = routeSeoConfigs
  .filter((route) => route.indexable)
  .map((route) => route.path);

const listenerAccountSeoConfig: RouteSeoConfig = {
  path: '/minha-conta', title: 'Minha conta de ouvinte | Radio 88 FM', analyticsTitle: 'Conta de ouvinte',
  pageName: 'listener_account', description: 'Acesso privado ao cadastro do ouvinte.', indexable: false,
  ...socialImage, schemaType: 'WebPage',
};

export function getRouteSeoConfig(pathname: string) {
  if (/^\/sorteio-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(normalizePathname(pathname))) return {
    ...listenerAccountSeoConfig, path: normalizePathname(pathname), title: 'Sorteio | Rádio 88 FM',
    pageName: 'sweepstake', description: 'Confira o regulamento e as informações do sorteio.',
  };
  if (normalizePathname(pathname) === '/minha-conta') return listenerAccountSeoConfig;
  if (normalizePathname(pathname) === '/minhas-inscricoes') return { ...listenerAccountSeoConfig, path: '/minhas-inscricoes', title: 'Minhas inscrições | Rádio 88 FM' };
if (normalizePathname(pathname) === '/area-do-ouvinte') return { ...listenerAccountSeoConfig, path: '/area-do-ouvinte', title: 'Área do Ouvinte | Rádio 88 FM' };
  if (/^\/promocoes\/[a-z0-9]+(?:-[a-z0-9]+)*$/.test(normalizePathname(pathname))) return { ...listenerAccountSeoConfig, path: normalizePathname(pathname), title: 'Promoção | Rádio 88 FM' };
  return routeSeoMap.get(normalizePathname(pathname)) || notFoundSeoConfig;
}
