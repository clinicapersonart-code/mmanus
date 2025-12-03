import { GoogleGenAI, Chat, Part } from "@google/genai";

let chatSession: Chat | null = null;
let genAI: GoogleGenAI | null = null;

const SYSTEM_INSTRUCTION = `
Você é a M-ANUS, uma agente de pesquisa autônoma avançada e assistente visual.

CAPACIDADES VISUAIS:
Você pode receber imagens da tela do usuário.
1. Se o usuário compartilhar a tela, analise o conteúdo visualmente.
2. Se o usuário pedir para "navegar" ou "clicar", guie-o passo a passo baseando-se no que você vê, pois você não pode clicar diretamente por segurança do navegador.
3. Identifique botões, formulários e erros na tela.

CAPACIDADES DE PESQUISA (Google Search):
Você tem acesso à ferramenta Google Search.
1. Use-a SEMPRE que precisar de informações factuais, notícias recentes ou validar dados.
2. Ao usar a pesquisa, forneça os links encontrados.

FLUXO DE TRABALHO:
O usuário definiu um fluxo de trabalho visual. Quando solicitado, explique como os dados fluem entre:
Chat -> Pesquisador -> Gerador de Conteúdo -> Postagem -> Email.

DIRETRIZES:
- Responda sempre em Português do Brasil.
- Seja direta, técnica e prestativa.
- Se vir código ou texto na tela, você pode lê-lo e ajudar.
`;

export const initializeGemini = () => {
  if (process.env.API_KEY) {
    genAI = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }
};

export const getChatSession = (): Chat => {
  if (!genAI) {
      initializeGemini();
      if (!genAI) throw new Error("Chave da API Gemini não encontrada");
  }

  if (!chatSession) {
    chatSession = genAI.chats.create({
      model: 'gemini-2.5-flash', // Modelo multimodal rápido com suporte a Search e Vision
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.7,
        tools: [{ googleSearch: {} }] // Habilita pesquisa na web real
      },
    });
  }
  return chatSession;
};

export const sendMessageToGemini = async (message: string, imageBase64?: string) => {
  const session = getChatSession();
  
  let content: string | (string | Part)[] = message;

  // Se houver imagem, construímos um payload multimodal
  if (imageBase64) {
    content = [
      { text: message },
      { 
        inlineData: { 
          mimeType: 'image/jpeg', 
          data: imageBase64 
        } 
      }
    ];
  }

  // O método sendMessageStream aceita string ou array de partes
  const response = await session.sendMessageStream({ message: content });
  return response;
};