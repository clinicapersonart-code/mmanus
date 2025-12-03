import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Sparkles, AlertCircle, Eye, EyeOff, MonitorPlay } from 'lucide-react';
import { Message } from '../types';
import { sendMessageToGemini, initializeGemini } from '../services/geminiService';
import { GenerateContentResponse } from '@google/genai';

interface ChatInterfaceProps {
  onNodeActivation: (nodeId: string | null) => void;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ onNodeActivation }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'model',
      content: "Olá! Sou a M-ANUS. Posso ver sua tela, pesquisar na web e controlar o fluxo. Clique no ícone de 'Olho' para compartilhar sua tela e me peça para analisar ou ajudar em tarefas.",
      timestamp: Date.now()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    initializeGemini();
    return () => {
        stopScreenShare(); // Limpeza ao desmontar
    };
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Função para iniciar captura de tela
  const startScreenShare = async () => {
    try {
        const stream = await navigator.mediaDevices.getDisplayMedia({ 
            video: { width: 1280, height: 720 } // Otimizado para token count
        });
        
        if (videoRef.current) {
            videoRef.current.srcObject = stream;
            await videoRef.current.play();
        }
        
        streamRef.current = stream;
        setIsScreenSharing(true);

        // Detectar se o usuário parou o compartilhamento via UI do navegador
        stream.getVideoTracks()[0].onended = () => {
            stopScreenShare();
        };

    } catch (err) {
        console.error("Erro ao compartilhar tela:", err);
        setError("Permissão de tela negada ou cancelada.");
    }
  };

  const stopScreenShare = () => {
    if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
    }
    if (videoRef.current) {
        videoRef.current.srcObject = null;
    }
    setIsScreenSharing(false);
  };

  const captureScreenFrame = (): string | undefined => {
      if (!isScreenSharing || !videoRef.current) return undefined;

      const canvas = document.createElement('canvas');
      const video = videoRef.current;
      
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      const ctx = canvas.getContext('2d');
      if (!ctx) return undefined;
      
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      // Retorna base64 sem o prefixo data:image/jpeg;base64,
      const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
      return dataUrl.split(',')[1];
  };

  const simulateWorkflow = async (userText: string) => {
    const lower = userText.toLowerCase();
    
    if (lower.includes('pesquisa') || lower.includes('buscar') || lower.includes('research')) {
       onNodeActivation('research-1741620125096');
       await new Promise(r => setTimeout(r, 2000));
    }
    
    if (lower.includes('escrev') || lower.includes('post') || lower.includes('blog') || lower.includes('analis')) {
       onNodeActivation('aiModel-1741620152059');
       await new Promise(r => setTimeout(r, 2000));
       onNodeActivation('post-1741620196414');
       await new Promise(r => setTimeout(r, 1500));
    }

    if (lower.includes('email') || lower.includes('enviar')) {
       onNodeActivation('sendEmail-1741620223477');
       await new Promise(r => setTimeout(r, 1500));
    }

    onNodeActivation(null);
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    if (!process.env.API_KEY) {
        setError("Chave da API não encontrada.");
        return;
    }

    const imageBase64 = captureScreenFrame();

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);
    setError(null);

    onNodeActivation('chat-1741619995340');

    try {
      simulateWorkflow(userMsg.content);

      // Envia texto + imagem (se houver)
      const streamResult = await sendMessageToGemini(userMsg.content, imageBase64);
      
      const botMsgId = (Date.now() + 1).toString();
      setMessages(prev => [...prev, {
        id: botMsgId,
        role: 'model',
        content: '',
        timestamp: Date.now(),
        isStreaming: true
      }]);

      let fullText = '';
      for await (const chunk of streamResult) {
         const text = (chunk as GenerateContentResponse).text;
         if (text) {
             fullText += text;
             setMessages(prev => prev.map(m => 
                 m.id === botMsgId ? { ...m, content: fullText } : m
             ));
         }
      }
      
      setMessages(prev => prev.map(m => 
          m.id === botMsgId ? { ...m, isStreaming: false } : m
      ));

    } catch (err: any) {
      console.error(err);
      setError(err.message || "Erro na conexão.");
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'model',
        content: "Erro ao processar solicitação. Verifique sua conexão ou a chave de API.",
        timestamp: Date.now()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-gray-950 border-r border-gray-800 shadow-xl relative">
      {/* Hidden Video Element for Screen Capture */}
      <video ref={videoRef} className="hidden" muted playsInline />

      {/* Header */}
      <div className="p-4 border-b border-gray-800 bg-gray-900/50 backdrop-blur flex items-center justify-between">
        <div className="flex items-center gap-3">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${isScreenSharing ? 'bg-red-500 animate-pulse' : 'bg-blue-600'}`}>
                {isScreenSharing ? <Eye className="w-5 h-5 text-white" /> : <Sparkles className="w-5 h-5 text-white" />}
            </div>
            <div>
                <h2 className="font-bold text-gray-100">IA M-ANUS</h2>
                <p className="text-xs text-gray-400">
                    {isScreenSharing ? 'Visualizando Tela • Ao Vivo' : 'Orquestrador • gpt-4o-mini'}
                </p>
            </div>
        </div>
      </div>

      {/* Screen Share Indicator overlay */}
      {isScreenSharing && (
          <div className="bg-red-900/30 border-b border-red-900/50 p-2 text-center">
              <p className="text-xs text-red-200 flex items-center justify-center gap-2">
                  <MonitorPlay className="w-3 h-3" />
                  A IA está vendo sua tela agora.
              </p>
          </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
              msg.role === 'user' ? 'bg-gray-700' : 'bg-blue-900/50'
            }`}>
              {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4 text-blue-400" />}
            </div>
            
            <div className={`max-w-[85%] space-y-1`}>
                <div className={`p-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
                msg.role === 'user' 
                    ? 'bg-gray-800 text-gray-100 rounded-tr-sm' 
                    : 'bg-blue-950/20 text-gray-200 border border-blue-900/30 rounded-tl-sm'
                }`}>
                {msg.content}
                {msg.isStreaming && <span className="inline-block w-1.5 h-4 ml-1 align-middle bg-blue-400 animate-pulse"/>}
                </div>
            </div>
          </div>
        ))}
        {error && (
            <div className="flex items-center gap-2 p-3 text-red-400 bg-red-900/20 rounded-lg text-sm border border-red-900/50">
                <AlertCircle className="w-4 h-4" />
                {error}
            </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-gray-800 bg-gray-900/30">
        <div className="flex gap-2">
            <button
                onClick={isScreenSharing ? stopScreenShare : startScreenShare}
                className={`p-3 rounded-xl transition-all border ${
                    isScreenSharing 
                    ? 'bg-red-500/20 border-red-500/50 text-red-400 hover:bg-red-500/30' 
                    : 'bg-gray-800 border-gray-700 text-gray-400 hover:text-white hover:bg-gray-700'
                }`}
                title={isScreenSharing ? "Parar de ver tela" : "Compartilhar tela com IA"}
            >
                {isScreenSharing ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
            
            <div className="relative flex-1">
            <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder={isScreenSharing ? "Pergunte sobre o que está na tela..." : "Descreva sua tarefa..."}
                className="w-full bg-gray-900 border border-gray-700 text-gray-100 rounded-xl pl-4 pr-12 py-3 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 placeholder-gray-500 transition-all"
                disabled={isLoading}
            />
            <button
                onClick={handleSend}
                disabled={isLoading || !input.trim()}
                className="absolute right-2 top-2 p-1.5 bg-blue-600 hover:bg-blue-500 disabled:bg-gray-700 disabled:text-gray-500 text-white rounded-lg transition-colors"
            >
                <Send className="w-4 h-4" />
            </button>
            </div>
        </div>
        <p className="text-[10px] text-gray-600 mt-2 text-center flex items-center justify-center gap-1">
             {isScreenSharing ? (
                 <span className="text-red-400">● Módulo de Visão Ativo</span>
             ) : (
                 "Ative o 'Olho' para permitir que a IA veja seu navegador"
             )}
        </p>
      </div>
    </div>
  );
};

export default ChatInterface;