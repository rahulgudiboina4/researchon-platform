'use client';

import React, { useState, useEffect } from 'react';
import { 
  Sparkles, Send, BrainCircuit, BookOpen, AlertCircle, Compass, HelpCircle, 
  FilePlus, ChevronRight, Search, Star, Trash2, Edit2, FileDown, MessageSquare, Plus
} from 'lucide-react';
import { api } from '@/services/api';
import { useUI } from '@/app/layout';

export default function AIChatCompanion() {
  const uiContext = useUI();
  
  // Tab view: TOPIC_GEN or SAVED_CHATS
  const [leftTab, setLeftTab] = useState<'TOPIC_GEN' | 'SAVED_CHATS'>('SAVED_CHATS');
  const [chats, setChats] = useState<any[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [searchChatQuery, setSearchChatQuery] = useState('');
  const [renameState, setRenameState] = useState<{ id: string; title: string } | null>(null);

  // Topic Gen state
  const [domain, setDomain] = useState('Computer Science');
  const [keywordInput, setKeywordInput] = useState('');
  const [keywords, setKeywords] = useState<string[]>(['Machine Learning', 'Edge Computing']);
  const [interestArea, setInterestArea] = useState('Smart Healthcare');
  const [difficulty, setDifficulty] = useState('ADVANCED');
  const [topicResults, setTopicResults] = useState<any[]>([]);
  const [generatingTopics, setGeneratingTopics] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState<any | null>(null);

  // Chatbot State
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState<Array<{ sender: 'user' | 'ai'; text: string; time: string }>>([
    { sender: 'ai', text: 'Hello! I am your ReseArchon AI Companion. Ask me to outline methodologies, explain machine learning layers (e.g. self-attention, LSTM), write problem statements, or draft IEEE reference formats.', time: '10:00 AM' }
  ]);
  const [sendingChat, setSendingChat] = useState(false);

  useEffect(() => {
    loadSavedChats();
  }, []);

  const loadSavedChats = async () => {
    try {
      const data = await api.getChats();
      setChats(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddKeyword = () => {
    if (keywordInput.trim() && !keywords.includes(keywordInput.trim())) {
      setKeywords(prev => [...prev, keywordInput.trim()]);
      setKeywordInput('');
    }
  };

  const handleRemoveKeyword = (kw: string) => {
    setKeywords(prev => prev.filter(k => k !== kw));
  };

  const handleGenerateTopics = async () => {
    setGeneratingTopics(true);
    try {
      const results = await api.generateTopics({
        domain,
        keywords,
        interest_area: interestArea,
        difficulty
      });
      setTopicResults(results.topics || []);
      setSelectedTopic(results.topics ? results.topics[0] : null);
      uiContext.addNotification("Generated 10 novel research topics!");
    } catch (err) {
      console.error(err);
    } finally {
      setGeneratingTopics(false);
    }
  };

  const handleStartNewChat = () => {
    setActiveChatId(null);
    setMessages([
      { sender: 'ai', text: 'Hello! This is a new research conversation thread. How can I help you draft manuscripts or solve equations today?', time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
    ]);
    uiContext.addNotification("Started new chat session.");
  };

  const handleSendMessage = async (textToSend?: string) => {
    const query = textToSend || chatInput;
    if (!query.trim()) return;

    // Add user message
    const userMsg = { sender: 'user' as const, text: query, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    if (!textToSend) setChatInput('');
    setSendingChat(true);

    // Simulated AI response
    setTimeout(async () => {
      let aiText = '';
      const qLower = query.toLowerCase();

      if (qLower.includes('attention') || qLower.includes('transformer')) {
        aiText = "The self-attention mechanism in transformers computes representations of input sequences by relating different positions. Formally: Attention(Q, K, V) = softmax(QK^T / sqrt(d_k))V. In CV and NLP, this eliminates recurrent bottlenecks, permitting O(1) path lengths for global dependencies.";
      } else if (qLower.includes('baseline') || qLower.includes('experiment')) {
        aiText = "For standard medical image classification (e.g., CT scans, X-rays), establish these experiment baselines:\n1. ResNet-50 trained from scratch (to test depth parameters).\n2. DenseNet-121 pre-trained on ImageNet (testing transfer efficiency).\n3. Standard metrics evaluation: Precision, Recall, F1-Score, and ROC-AUC curves.";
      } else if (qLower.includes('gap') || qLower.includes('blockchain')) {
        aiText = "Smart contract research gaps often reside around high execution overhead (gas limits) and network latency. A viable statement: 'While proof-of-stake chains achieve transactional finality under 2s, current literature lacks gas scheduling frameworks that prioritize medical alert logs under high congestion.'";
      } else {
        aiText = `Regarding your query about "${query}": We recommend structuring your approach in three stages: 1) Frame a clear mathematical objective function. 2) Establish a benchmark comparing classical models (e.g., Random Forest) with deep networks. 3) Detail dataset preprocessing pipeline steps. Let me know if you need help drafting specific code snippets.`;
      }

      const finalMessages = [...updatedMessages, {
        sender: 'ai' as const,
        text: aiText,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }];
      setMessages(finalMessages);
      setSendingChat(false);

      // Persist conversation
      const chatId = activeChatId || 'chat-' + Date.now();
      const chatTitle = activeChatId ? (chats.find(c => c.chatId === activeChatId)?.title || query.slice(0, 30)) : query.slice(0, 30);
      
      try {
        await api.saveChat({
          chatId,
          title: chatTitle,
          messages: finalMessages
        });
        if (!activeChatId) {
          setActiveChatId(chatId);
          loadSavedChats();
        }
      } catch (err) {
        console.error("Save chat failed: ", err);
      }
    }, 800);
  };

  const handleSelectChat = (chat: any) => {
    setActiveChatId(chat.chatId);
    setMessages(chat.messages);
    uiContext.addNotification(`Loaded conversation "${chat.title}"`);
  };

  const handleRenameChat = async (chatId: string) => {
    if (!renameState || !renameState.title.trim()) return;
    try {
      await api.renameChat(chatId, renameState.title);
      setRenameState(null);
      loadSavedChats();
      uiContext.addNotification("Chat session renamed.");
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteChat = async (chatId: string) => {
    if (!confirm("Delete this conversation thread permanently?")) return;
    try {
      await api.deleteChat(chatId);
      if (activeChatId === chatId) {
        handleStartNewChat();
      }
      loadSavedChats();
      uiContext.addNotification("Conversation thread deleted.");
    } catch (err) {
      console.error(err);
    }
  };

  const handleExportChat = () => {
    const formatted = messages.map(m => `[${m.time}] ${m.sender.toUpperCase()}: ${m.text}`).join('\n\n');
    const blob = new Blob([formatted], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ReseArchon_ChatTranscript_${activeChatId || 'new'}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    uiContext.addNotification("Downloading transcript file...");
  };

  const filteredChats = chats.filter(c => c.title.toLowerCase().includes(searchChatQuery.toLowerCase()));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(100vh-140px)] animate-slide-up">
      
      {/* LEFT PANE - Topic Gen & Saved Chats */}
      <div className="glass-card p-5 rounded-2xl border border-border-light dark:border-border-dark flex flex-col justify-between gap-4 overflow-hidden relative">
        <div className="flex flex-col gap-3 overflow-y-auto pr-1">
          
          {/* Header tabs selector */}
          <div className="flex bg-slate-100 dark:bg-slate-900/60 p-1 border border-border-light dark:border-border-dark rounded-xl shrink-0">
            <button
              onClick={() => setLeftTab('SAVED_CHATS')}
              className={`flex-1 py-1.5 text-[10px] font-extrabold tracking-wider rounded-lg transition ${
                leftTab === 'SAVED_CHATS' ? 'bg-brand-500 text-white shadow-md' : 'text-slate-500 hover:text-slate-200'
              }`}
            >
              SAVED CONVERSATIONS ({chats.length})
            </button>
            <button
              onClick={() => setLeftTab('TOPIC_GEN')}
              className={`flex-1 py-1.5 text-[10px] font-extrabold tracking-wider rounded-lg transition ${
                leftTab === 'TOPIC_GEN' ? 'bg-brand-500 text-white shadow-md' : 'text-slate-500 hover:text-slate-200'
              }`}
            >
              TOPIC ARCHITECT
            </button>
          </div>

          {/* TAB 1: SAVED CHATS LIST */}
          {leftTab === 'SAVED_CHATS' && (
            <div className="flex flex-col gap-3 animate-fade-in mt-1">
              
              <div className="flex justify-between items-center gap-2">
                <div className="relative flex-grow text-xs">
                  <Search className="absolute left-2.5 top-2 w-3.5 h-3.5 text-slate-500" />
                  <input
                    type="text"
                    value={searchChatQuery}
                    onChange={(e) => setSearchChatQuery(e.target.value)}
                    placeholder="Search saved conversations..."
                    className="w-full bg-slate-950 border border-border-light dark:border-border-dark rounded-lg pl-8 pr-2 py-1.5 text-[10px] focus:outline-none"
                  />
                </div>
                <button
                  onClick={handleStartNewChat}
                  className="p-1.5 bg-brand-600 hover:bg-brand-500 text-white rounded-lg flex items-center justify-center gap-1 text-[10px] font-bold shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" /> New Chat
                </button>
              </div>

              <div className="flex flex-col gap-2 max-h-[300px] overflow-y-auto pr-0.5">
                {filteredChats.map((c) => (
                  <div
                    key={c.chatId}
                    className={`p-3 rounded-xl border text-xs flex justify-between items-center gap-2 group transition ${
                      activeChatId === c.chatId
                        ? 'border-brand-500/50 bg-brand-500/5'
                        : 'border-border-light dark:border-border-dark bg-slate-800/10 hover:border-brand-500/25'
                    }`}
                  >
                    <div 
                      onClick={() => handleSelectChat(c)}
                      className="flex-grow cursor-pointer flex items-center gap-2 min-w-0"
                    >
                      <MessageSquare className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                      {renameState?.id === c.chatId ? (
                        <input
                          type="text"
                          value={renameState.title}
                          onChange={(e) => setRenameState({ ...renameState, title: e.target.value })}
                          onKeyDown={(e) => e.key === 'Enter' && handleRenameChat(c.chatId)}
                          className="bg-slate-950 border border-border-light dark:border-border-dark rounded px-1 text-[10px] focus:outline-none w-full"
                          autoFocus
                        />
                      ) : (
                        <span className="truncate font-medium text-slate-300 group-hover:text-slate-100">{c.title}</span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                      {renameState?.id === c.chatId ? (
                        <button
                          onClick={() => handleRenameChat(c.chatId)}
                          className="text-emerald-500 hover:text-emerald-400 font-bold"
                        >
                          Save
                        </button>
                      ) : (
                        <button
                          onClick={() => setRenameState({ id: c.chatId, title: c.title })}
                          className="p-0.5 text-slate-500 hover:text-slate-300"
                        >
                          <Edit2 className="w-3 h-3" />
                        </button>
                      )}
                      <button
                        onClick={() => handleDeleteChat(c.chatId)}
                        className="p-0.5 text-slate-500 hover:text-rose-500"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: NOVEL TOPIC ARCHITECT */}
          {leftTab === 'TOPIC_GEN' && (
            <div className="flex flex-col gap-3 animate-fade-in">
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Research Domain</label>
                  <input
                    type="text"
                    value={domain}
                    onChange={(e) => setDomain(e.target.value)}
                    className="w-full bg-slate-900 border border-border-light dark:border-border-dark rounded-xl px-3 py-1.5 text-slate-200"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Difficulty Target</label>
                  <select
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value)}
                    className="w-full bg-slate-900 border border-border-light dark:border-border-dark rounded-xl px-2 py-2 text-slate-200"
                  >
                    <option value="BEGINNER">Beginner</option>
                    <option value="INTERMEDIATE">Intermediate</option>
                    <option value="ADVANCED">Advanced / IEEE Potential</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1.5 text-xs">
                <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Specific Interest Area</label>
                <input
                  type="text"
                  value={interestArea}
                  onChange={(e) => setInterestArea(e.target.value)}
                  className="w-full bg-slate-900 border border-border-light dark:border-border-dark rounded-xl px-3 py-1.5 text-slate-200"
                  placeholder="e.g. Healthcare, Edge network optimization"
                />
              </div>

              <div className="flex flex-col gap-1.5 text-xs">
                <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Keywords</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={keywordInput}
                    onChange={(e) => setKeywordInput(e.target.value)}
                    className="flex-grow bg-slate-900 border border-border-light dark:border-border-dark rounded-xl px-3 py-1.5 text-slate-200"
                    placeholder="Add keyword (hit enter)"
                    onKeyDown={(e) => e.key === 'Enter' && handleAddKeyword()}
                  />
                  <button
                    onClick={handleAddKeyword}
                    className="px-3 bg-slate-800 border border-border-light dark:border-border-dark rounded-xl text-slate-300 hover:text-white"
                  >
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-1 mt-1">
                  {keywords.map(k => (
                    <span 
                      key={k} 
                      className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-brand-500/10 text-brand-600 dark:text-brand-400 border border-brand-500/20"
                    >
                      {k}
                      <button onClick={() => handleRemoveKeyword(k)} className="hover:text-rose-400 font-extrabold">&times;</button>
                    </span>
                  ))}
                </div>
              </div>

              <button
                onClick={handleGenerateTopics}
                disabled={generatingTopics}
                className="w-full py-2 bg-brand-600 hover:bg-brand-500 text-xs font-bold text-white shadow-md rounded-xl transition"
              >
                {generatingTopics ? 'Synthesizing novel patterns...' : 'Generate 10 Novel Topics'}
              </button>

              {topicResults.length > 0 && (
                <div className="flex flex-col gap-2 mt-2">
                  <span className="font-bold uppercase text-[9px] text-slate-400 tracking-wider">Generated Subjects</span>
                  <div className="flex flex-col gap-1.5 max-h-[160px] overflow-y-auto">
                    {topicResults.map((t) => (
                      <div
                        key={t.id}
                        onClick={() => setSelectedTopic(t)}
                        className={`p-2.5 rounded-xl border text-xs cursor-pointer flex justify-between items-center transition ${
                          selectedTopic?.id === t.id
                            ? 'border-brand-500/50 bg-brand-500/5'
                            : 'border-border-light dark:border-border-dark bg-slate-800/10 hover:border-brand-500/20'
                        }`}
                      >
                        <span className="truncate max-w-[280px] font-medium">{t.title}</span>
                        <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Selected Topic details view */}
        {selectedTopic && leftTab === 'TOPIC_GEN' && (
          <div className="p-4 bg-slate-800/25 border border-border-light dark:border-border-dark rounded-xl text-xs flex flex-col gap-2 h-44 overflow-y-auto shrink-0 leading-relaxed animate-fade-in">
            <h4 className="font-bold text-brand-600 dark:text-brand-400 font-display mb-1">{selectedTopic.title}</h4>
            <p><strong>Problem:</strong> {selectedTopic.problemStatement}</p>
            <p><strong>Research Gap:</strong> {selectedTopic.researchGap}</p>
            <div className="flex justify-between items-center text-[10px] text-slate-400 mt-1 border-t border-border-light dark:border-border-dark pt-1">
              <span>Accuracy Target: <strong>{selectedTopic.expectedAccuracy}</strong></span>
              <span>Dataset: <strong>{selectedTopic.datasets.split(',')[0]}</strong></span>
            </div>
          </div>
        )}
      </div>

      {/* RIGHT PANE - Chatbot Workspace */}
      <div className="glass-card p-5 rounded-2xl border border-border-light dark:border-border-dark flex flex-col justify-between overflow-hidden relative h-full">
        <div className="absolute -left-10 -bottom-10 w-44 h-44 rounded-full bg-brand-500/5 blur-2xl pointer-events-none" />

        {/* Header */}
        <div className="flex items-center justify-between border-b border-border-light dark:border-border-dark pb-2.5 shrink-0 z-10">
          <div className="flex items-center gap-1.5">
            <Compass className="w-5 h-5 text-indigo-500" />
            <h3 className="font-display font-extrabold text-base">Research Chat Companion</h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleExportChat}
              className="p-1.5 rounded-lg hover:bg-slate-850 text-slate-400 hover:text-white transition"
              title="Export conversation history"
            >
              <FileDown className="w-4 h-4" />
            </button>
            <span className="text-[9px] font-bold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
              AI Engine Online
            </span>
          </div>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto py-4 flex flex-col gap-3.5 pr-1 my-2 min-h-0 relative z-10">
          {messages.map((m, idx) => (
            <div key={idx} className={`flex flex-col gap-1 max-w-[85%] ${m.sender === 'user' ? 'self-end items-end' : 'self-start items-start'}`}>
              <div className={`p-3 rounded-2xl text-xs leading-relaxed border ${
                m.sender === 'user'
                  ? 'bg-brand-600 border-brand-500/35 text-white rounded-tr-none'
                  : 'glass-card border-border-light dark:border-border-dark text-slate-600 dark:text-slate-300 rounded-tl-none'
              }`}>
                {m.text.split('\n').map((line, lIdx) => (
                  <p key={lIdx} className={lIdx > 0 ? 'mt-1.5' : ''}>{line}</p>
                ))}
              </div>
              <span className="text-[9px] text-slate-400 dark:text-slate-500 px-1">{m.time}</span>
            </div>
          ))}
          {sendingChat && (
            <div className="self-start p-3 rounded-2xl bg-slate-800/30 border border-border-light dark:border-border-dark text-xs text-slate-500 animate-pulse">
              Synthesizing response...
            </div>
          )}
        </div>

        {/* Quick Help prompts & Input Panel */}
        <div className="flex flex-col gap-3 shrink-0 relative z-10">
          <div className="flex flex-wrap gap-1.5">
            {[
              { label: 'Explain self-attention formula', query: 'Explain self-attention mathematical formula' },
              { label: 'Baselines for medical CNNs', query: 'Suggest baseline experiments for medical CNN' },
              { label: 'Blockchain research gap', query: 'Draft a research gap statement about blockchain gas limits' }
            ].map((p, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(p.query)}
                className="px-2.5 py-1 text-[10px] rounded-lg bg-slate-100 dark:bg-slate-900 border border-border-light dark:border-border-dark text-slate-500 hover:text-slate-200 transition"
              >
                {p.label}
              </button>
            ))}
          </div>

          <form 
            onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              className="flex-1 bg-slate-950 border border-border-light dark:border-border-dark rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-brand-500"
              placeholder="Ask anything (methodology drafts, citation fixes)..."
              required
            />
            <button
              type="submit"
              className="p-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white shadow-lg transition"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
