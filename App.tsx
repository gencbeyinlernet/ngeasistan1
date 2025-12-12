import React, { useState, useCallback, useEffect } from 'react';
import { MindMapData, User } from './types';
import { loadMindMapData, saveMindMapData } from './services/storageService';
import MindMapEditor from './components/MindMapEditor';
import MindMapGraph from './components/MindMapGraph';
import Login from './components/Login';
import { generateMindMapStructure } from './services/geminiService';
import { Sparkles, Loader2, Download, AlertCircle, LogOut, UserCircle } from 'lucide-react';
import * as d3 from 'd3';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [data, setData] = useState<MindMapData>(loadMindMapData()); // Load from DB (local storage)
  const [aiPrompt, setAiPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Persistence: Save data whenever it changes
  useEffect(() => {
    saveMindMapData(data);
  }, [data]);

  // Recursively update a node by ID
  const updateNodeRecursive = (current: MindMapData, updatedNode: MindMapData): MindMapData => {
    if (current.id === updatedNode.id) {
      return updatedNode;
    }
    if (current.children) {
      return {
        ...current,
        children: current.children.map((child) => updateNodeRecursive(child, updatedNode)),
      };
    }
    return current;
  };

  // Recursively find and toggle collapsed state
  const toggleNodeRecursive = (current: MindMapData, nodeId: string): MindMapData => {
      if (current.id === nodeId) {
          return { ...current, collapsed: !current.collapsed };
      }
      if (current.children) {
          return {
              ...current,
              children: current.children.map(c => toggleNodeRecursive(c, nodeId))
          };
      }
      return current;
  };

  // Delete node recursive
  const deleteNodeRecursive = (current: MindMapData, nodeIdToDelete: string): MindMapData | null => {
      if(current.id === nodeIdToDelete) return null; 
      
      if(current.children) {
          const filteredChildren = current.children
            .map(c => deleteNodeRecursive(c, nodeIdToDelete))
            .filter((c): c is MindMapData => c !== null);
            
          return { ...current, children: filteredChildren };
      }
      return current;
  };

  const handleNodeUpdate = useCallback((updatedNode: MindMapData) => {
    if (user?.role !== 'admin') return; // Security check

    if (updatedNode.id === data.id) {
        setData(updatedNode);
    } else {
        setData((prev) => updateNodeRecursive(prev, updatedNode));
    }
  }, [data, user]);

  const handleNodeDelete = useCallback((nodeId: string) => {
      if (user?.role !== 'admin') return; // Security check

      if (nodeId === data.id) {
          setError("Ana fikri silemezsiniz.");
          setTimeout(() => setError(null), 3000);
          return;
      }
      setData((prev) => {
          const res = deleteNodeRecursive(prev, nodeId);
          return res || prev;
      });
  }, [data, user]);

  const handleGraphNodeToggle = useCallback((nodeId: string) => {
      setData(prev => toggleNodeRecursive(prev, nodeId));
  }, []);

  const handleAiGenerate = async () => {
    if (user?.role !== 'admin') return;
    if (!aiPrompt.trim()) return;
    setIsGenerating(true);
    setError(null);
    try {
      const newData = await generateMindMapStructure(aiPrompt);
      setData(newData);
      setAiPrompt('');
    } catch (err) {
      setError("AI üretim hatası. Lütfen tekrar deneyin.");
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadJson = () => {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(data, null, 2));
      const downloadAnchorNode = document.createElement('a');
      downloadAnchorNode.setAttribute("href", dataStr);
      downloadAnchorNode.setAttribute("download", "cagri_merkezi_asistani.json");
      document.body.appendChild(downloadAnchorNode);
      downloadAnchorNode.click();
      downloadAnchorNode.remove();
  };

  const handleLogout = () => {
      setUser(null);
  };

  if (!user) {
      return <Login onLogin={setUser} />;
  }

  const isAdmin = user.role === 'admin';

  return (
    <div className="flex h-screen w-full overflow-hidden">
      {/* Left Panel: Editor */}
      <div className="w-1/3 min-w-[320px] max-w-[500px] h-full flex flex-col border-r border-gray-200 bg-gray-50 z-20 shadow-xl">
        {/* Header */}
        <div className="p-4 border-b border-gray-200 bg-white">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
                <img 
                  src="https://www.novarge.com.tr/assets/img/logo.png" 
                  alt="Novarge" 
                  className="h-8 w-auto object-contain"
                  onError={(e) => {
                     e.currentTarget.style.display = 'none';
                     // Fallback if image fails
                     const span = document.createElement('span');
                     span.className = 'text-lg font-bold text-indigo-800';
                     span.innerText = 'novarge';
                     e.currentTarget.parentElement?.prepend(span);
                  }}
                />
            </div>
            <button onClick={handleLogout} className="text-gray-400 hover:text-red-500 transition-colors p-1" title="Çıkış Yap">
                <LogOut size={18} />
            </button>
          </div>
          <div className="mb-2">
              <h1 className="text-sm font-bold text-gray-800 tracking-tight">Çağrı Merkezi Asistanı</h1>
          </div>
          
          <div className="flex items-center gap-2 text-xs bg-gray-100 p-2 rounded-md border border-gray-200">
             <UserCircle size={14} className="text-gray-500" />
             <span className="font-semibold text-gray-700">{user.username}</span>
             <span className={`ml-auto px-1.5 py-0.5 rounded text-[10px] uppercase font-bold ${isAdmin ? 'bg-indigo-100 text-indigo-700' : 'bg-green-100 text-green-700'}`}>
                 {isAdmin ? 'Yönetici' : 'Personel'}
             </span>
          </div>
        </div>

        {/* AI Generator Input - Only for Admin */}
        {isAdmin && (
            <div className="p-4 border-b border-gray-200 bg-white/50 backdrop-blur-sm">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 block">
                Yapay Zeka ile Oluştur
            </label>
            <div className="flex gap-2">
                <input 
                    type="text" 
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    placeholder="Örn: Müşteri İkna Senaryosu"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                    onKeyDown={(e) => e.key === 'Enter' && handleAiGenerate()}
                />
                <button 
                    onClick={handleAiGenerate}
                    disabled={isGenerating || !aiPrompt.trim()}
                    className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white p-2 rounded-md transition-colors flex items-center justify-center min-w-[40px]"
                >
                    {isGenerating ? <Loader2 className="animate-spin" size={18}/> : <Sparkles size={18} />}
                </button>
            </div>
            {error && (
                <div className="mt-2 text-xs text-red-600 flex items-center gap-1">
                    <AlertCircle size={12} /> {error}
                </div>
            )}
            </div>
        )}

        {/* Tree Editor */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-4">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-sm font-semibold text-gray-700">Akış {isAdmin ? 'Editörü' : 'Listesi'}</h2>
                <button 
                    onClick={downloadJson}
                    className="text-xs text-gray-500 hover:text-indigo-600 flex items-center gap-1 transition-colors"
                >
                    <Download size={14} /> JSON İndir
                </button>
            </div>
          
            <MindMapEditor 
                node={data} 
                onUpdate={handleNodeUpdate} 
                onDelete={handleNodeDelete} 
                readOnly={!isAdmin}
            />
            
            <div className={`mt-8 p-4 rounded-lg border text-sm ${isAdmin ? 'bg-blue-50 border-blue-100 text-blue-800' : 'bg-green-50 border-green-100 text-green-800'}`}>
                <p className="font-medium mb-1">Bilgi:</p>
                <ul className="list-disc list-inside space-y-1 text-xs opacity-80">
                    {isAdmin ? (
                        <>
                            <li>Sol taraftan adımları düzenleyin.</li>
                            <li>"+" butonuna basarak alt adım ekleyin.</li>
                            <li>Değişiklikler otomatik kaydedilir.</li>
                        </>
                    ) : (
                        <>
                            <li>Görüşme esnasında adımları buradan takip edin.</li>
                            <li>Detayları görmek için başlıklara tıklayın.</li>
                            <li>Değişiklik yapma yetkiniz bulunmamaktadır.</li>
                        </>
                    )}
                </ul>
            </div>
        </div>
        
        {/* Footer */}
        <div className="p-3 border-t border-gray-200 bg-white text-xs text-center text-gray-400 font-medium">
            &copy; 2025 Novarge
        </div>
      </div>

      {/* Right Panel: Visualization */}
      <div className="flex-1 h-full relative bg-white">
        <MindMapGraph data={data} onNodeToggle={handleGraphNodeToggle} />
      </div>
    </div>
  );
};

export default App;