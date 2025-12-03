import { AppNode, AppEdge } from './types';

export const INITIAL_NODES: AppNode[] = [
  {
    id: "chat-1741619995340",
    type: "custom",
    position: { x: 159, y: 101 },
    data: {
      nodeName: "Interface de Chat",
      model: "gemini-2.5-flash",
      content: "Controlador central. Aceita entrada de texto e visão (screenshots).",
      actions: [
        {
          id: "action-1741620054742",
          name: "Pesquisador (Google Search)",
          description: "Acessa a web em tempo real",
          fields: [{ name: "assunto", type: "text", required: true }]
        },
        {
          id: "action-1741620121503",
          name: "Analisador Visual",
          description: "Lê a tela do usuário para guiar navegação",
          fields: [
            { name: "imagem", type: "image", required: true }
          ]
        }
      ]
    },
    measured: { width: 450, height: 478 }
  },
  {
    id: "research-1741620125096",
    type: "custom",
    position: { x: 725, y: 16 },
    data: {
      nodeName: "Pesquisa Web",
      model: "google-search-tool",
      content: "Executa buscas reais no Google para encontrar dados factuais solicitados pelo usuário."
    },
    measured: { width: 380, height: 458 }
  },
  {
    id: "aiModel-1741620152059",
    type: "custom",
    position: { x: 1170, y: 15 },
    data: {
      nodeName: "Gerador de Conteúdo",
      model: "gemini-2.5-flash",
      content: "Processa dados de pesquisa e imagens da tela para criar relatórios.",
      settings: { max_tokens: 128000 }
    },
    measured: { width: 380, height: 432 }
  },
  {
    id: "post-1741620196414",
    type: "custom",
    position: { x: 1740, y: 30 },
    data: {
      nodeName: "Formatador de Saída",
      fieldMappings: {
        titulo_post: "Resumo da Pesquisa",
        conteudo_post: "Análise Visual + Texto"
      }
    },
    measured: { width: 400, height: 793 }
  },
  {
    id: "sendEmail-1741620223477",
    type: "custom",
    position: { x: 705, y: 570 },
    data: {
      nodeName: "Ação Externa",
      to: "Usuário",
      subject: "Relatório de Tarefa",
      body: "Resultados da execução"
    },
    measured: { width: 400, height: 721 }
  }
];

export const INITIAL_EDGES: AppEdge[] = [
  {
    id: "e1",
    source: "chat-1741619995340",
    target: "research-1741620125096",
    animated: true,
    style: { stroke: '#5b5b5b' }
  },
  {
    id: "e2",
    source: "research-1741620125096",
    target: "aiModel-1741620152059",
    animated: true,
    style: { stroke: '#5b5b5b' }
  },
  {
    id: "e3",
    source: "aiModel-1741620152059",
    target: "post-1741620196414",
    animated: true,
    style: { stroke: '#5b5b5b' }
  },
  {
    id: "e4",
    source: "chat-1741619995340",
    target: "post-1741620196414",
    animated: true,
    style: { stroke: '#5b5b5b' }
  },
  {
    id: "e5",
    source: "chat-1741619995340",
    target: "sendEmail-1741620223477",
    animated: true,
    style: { stroke: '#5b5b5b' }
  }
];