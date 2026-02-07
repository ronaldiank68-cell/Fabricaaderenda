import React from 'react';
import { Question, Plan } from './types';

export const QUESTIONS: Question[] = [
  {
    id: 1,
    text: "Quanto você gasta por mês com produtos de limpeza?",
    icon: "🫧",
    context: "📊 Essa informação ajuda a estimar seus custos mensais e potencial de economia.",
    options: ["Menos de R$50", "Entre R$50 e R$100", "Mais de R$100"],
    bonus: "🧾 Planilha de economia doméstica registrada"
  },
  {
    id: 2,
    text: "Você já pensou em fazer seus próprios produtos de limpeza em casa?",
    icon: "🧴",
    context: "🧴 Essa resposta impacta diretamente no cálculo de viabilidade do manual.",
    options: ["Nunca pensei", "Já pensei, mas não sei como", "Já tentei, mas não deu certo"],
    bonus: "🧼 Lista de ingredientes básicos liberada"
  },
  {
    id: 3,
    text: "Hoje, seu maior objetivo seria economizar ou ganhar renda extra?",
    icon: "💧",
    context: "🧼 Com isso conseguimos entender seu perfil e priorizar as receitas certas.",
    options: ["Apenas economizar", "Economizar e vender", "Principalmente renda extra"],
    bonus: "📊 Tabela de precificação adicionada"
  },
  {
    id: 4,
    text: "Você tem acesso a itens básicos de cozinha (balde, colher, fogão)?",
    icon: "🧽",
    context: "🧽 Verificando a infraestrutura mínima necessária para sua produção.",
    options: ["Sim", "Alguns", "Não, mas posso providenciar"],
    bonus: "💧 Guia de produção simplificada desbloqueado"
  },
  {
    id: 5,
    text: "Você prefere algo mais simples ou mais completo?",
    icon: "📦",
    context: "🧾 Ajustando o nível de detalhamento do seu diagnóstico final.",
    options: ["Simples", "Completo"],
    bonus: "✨ Desconto exclusivo de acesso liberado"
  }
];

export const PLANS: Plan[] = [
  { 
    id: 'basic', 
    name: 'Comece Agora', 
    price: 'R$ 9,90',
    description: 'A forma mais econômica de dar o primeiro passo',
    footerText: 'Ideal para começar gastando pouco',
    ctaText: 'Quero começar',
    checkoutUrl: 'https://pay.cakto.com.br/wa5skw6_757286',
    benefits: [
      'Receitas de Sabão e Detergente',
      'Água sanitária caseira econômica',
      'Fórmulas básicas de uso diário',
      'Manual digital essencial'
    ]
  },
  { 
    id: 'complete', 
    name: 'Econômico + Renda', 
    price: 'R$ 27,90', 
    featured: true,
    seal: '⭐ MAIS ESCOLHIDO',
    sealSubtext: 'Equilíbrio entre preço e benefícios',
    description: 'A escolha racional para quem quer economizar',
    footerText: 'O equilíbrio perfeito entre preço e benefícios',
    ctaText: 'Escolher Intermediário',
    checkoutUrl: 'https://pay.cakto.com.br/arc3wb8',
    benefits: [
      'Tudo do plano básico incluso',
      'Amaciantes e Aromatizadores',
      'Guia para venda no bairro',
      'Kits de limpeza multiuso'
    ]
  },
  { 
    id: 'premium', 
    name: 'Produção Lucrativa', 
    price: 'R$ 49,90',
    isPremium: true,
    seal: '🏆 PREFERIDO DOS ALUNOS',
    sealSubtext: 'A escolha mais inteligente',
    description: 'Todas as vantagens e bônus desbloqueados',
    footerText: 'A escolha mais inteligente',
    ctaText: 'QUERO O MAIS COMPLETO',
    checkoutUrl: 'https://pay.cakto.com.br/35j7tff',
    benefits: [
      'Tudo dos outros planos incluso',
      '50 receitas profissionais testadas',
      'Guia de precificação e lucro',
      'Suporte prioritário vitalício'
    ]
  }
];

export const BONUSES_DATA = [
  {
    title: "Planilha de Economia Doméstica",
    description: "Ferramenta para organizar seus gastos mensais e visualizar pontos de redução imediata.",
    icon: "📊"
  },
  {
    title: "Lista de Ingredientes Essenciais",
    description: "Relação de matérias-primas com o melhor custo-benefício para fabricação caseira.",
    icon: "🧴"
  },
  {
    title: "Tabela Referencial de Preços",
    description: "Sugestões de valores para revenda baseadas em custos reais de produção.",
    icon: "🏷️"
  },
  {
    title: "Guia de Produção Simplificada",
    description: "Métodos otimizados para fabricação utilizando apenas utensílios domésticos comuns.",
    icon: "📖"
  },
  {
    title: "Redução na Taxa de Adesão",
    description: "Desconto exclusivo aplicado automaticamente ao seu diagnóstico de acesso.",
    icon: "📉"
  }
];

export const BONUSES_LIST = BONUSES_DATA.map(b => b.title);

export const BENEFITS = [
  { icon: '🧪', text: 'Receitas simples e testadas' },
  { icon: '💰', text: 'Economia imediata' },
  { icon: '🏠', text: 'Produção em casa' },
  { icon: '⚡', text: 'Método rápido e prático' }
];

export const UGC_DATA = [
  { name: 'Maria Souza', text: 'Comecei só pra economizar.', img: 'https://picsum.photos/seed/maria/600/800' },
  { name: 'Ricardo Santos', text: 'Hoje vendo no meu bairro.', img: 'https://picsum.photos/seed/joao/600/800' },
  { name: 'Ana Oliveira', text: 'Nunca imaginei que dava pra fazer isso em casa.', img: 'https://picsum.photos/seed/ana/600/800' }
];