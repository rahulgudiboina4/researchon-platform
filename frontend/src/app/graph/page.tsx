'use client';

import React, { useState, useEffect } from 'react';
import { GitGraph, Search, Sparkles, User, FileText, Database, Code, Compass, HelpCircle } from 'lucide-react';
import { api } from '@/services/api';
import { useUI } from '@/app/layout';

export default function KnowledgeGraphExplorer() {
  const uiContext = useUI();
  const [query, setQuery] = useState('');
  const [nodes, setNodes] = useState<any[]>([]);
  const [edges, setEdges] = useState<any[]>([]);
  const [selectedNode, setSelectedNode] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);

  const loadGraph = async (searchTerm = '') => {
    setLoading(true);
    try {
      const data = await api.getKnowledgeGraph(searchTerm);
      
      // Calculate coordinates dynamically based on node type to avoid overlaps
      const positionedNodes = data.nodes.map((n: any, idx: number) => {
        let x = 300;
        let y = 200;
        
        // Custom rows layout
        if (n.type === 'Guide') {
          const count = data.nodes.filter((item: any) => item.type === 'Guide').length;
          const posIdx = data.nodes.filter((item: any) => item.type === 'Guide').indexOf(n);
          x = 100 + (posIdx + 1) * (500 / (count + 1));
          y = 80;
        } else if (n.type === 'Project') {
          const count = data.nodes.filter((item: any) => item.type === 'Project').length;
          const posIdx = data.nodes.filter((item: any) => item.type === 'Project').indexOf(n);
          x = 100 + (posIdx + 1) * (500 / (count + 1));
          y = 200;
        } else if (n.type === 'Student') {
          const count = data.nodes.filter((item: any) => item.type === 'Student').length;
          const posIdx = data.nodes.filter((item: any) => item.type === 'Student').indexOf(n);
          x = 80 + (posIdx + 1) * (250 / (count + 1));
          y = 320;
        } else if (n.type === 'Dataset') {
          const count = data.nodes.filter((item: any) => item.type === 'Dataset').length;
          const posIdx = data.nodes.filter((item: any) => item.type === 'Dataset').indexOf(n);
          x = 350 + (posIdx + 1) * (250 / (count + 1));
          y = 320;
        } else if (n.type === 'Technology') {
          const count = data.nodes.filter((item: any) => item.type === 'Technology').length;
          const posIdx = data.nodes.filter((item: any) => item.type === 'Technology').indexOf(n);
          x = 80 + (posIdx + 1) * (520 / (count + 1));
          y = 440;
        }

        return { ...n, x, y };
      });

      setNodes(positionedNodes);
      setEdges(data.edges || []);
      
      // Auto select first node
      if (positionedNodes.length > 0) {
        setSelectedNode(positionedNodes[0]);
      } else {
        setSelectedNode(null);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGraph();
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadGraph(query);
  };

  const handleNodeClick = (node: any) => {
    setSelectedNode(node);
  };

  // Find edges related to selected node
  const getSelectedNodeEdges = () => {
    if (!selectedNode) return [];
    return edges.filter(e => e.source === selectedNode.id || e.target === selectedNode.id);
  };

  const getNodeIcon = (type: string) => {
    switch (type) {
      case 'Guide': return <User className="w-4 h-4 text-violet-500" />;
      case 'Student': return <User className="w-4 h-4 text-blue-500" />;
      case 'Project': return <FileText className="w-4 h-4 text-pink-500" />;
      case 'Dataset': return <Database className="w-4 h-4 text-emerald-500" />;
      case 'Technology': return <Code className="w-4 h-4 text-orange-500" />;
      default: return <Compass className="w-4 h-4 text-slate-400" />;
    }
  };

  return (
    <div className="flex flex-col gap-6 animate-slide-up h-full">
      
      {/* Search Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border-light dark:border-border-dark pb-4">
        <div>
          <h2 className="font-display font-extrabold text-2xl tracking-tight">Ecosystem Knowledge Graph</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Map intellectual relations linking students, guides, papers, datasets, and tech.
          </p>
        </div>

        {/* Search Input bar */}
        <form onSubmit={handleSearchSubmit} className="flex gap-2 shrink-0">
          <div className="relative">
            <Search className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Show all NLP projects..."
              className="bg-slate-100 dark:bg-slate-900 border border-border-light dark:border-border-dark rounded-xl pl-9 pr-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-brand-500 w-56"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-brand-600 hover:bg-brand-500 font-bold rounded-xl text-xs text-white"
          >
            Search Graph
          </button>
        </form>
      </div>

      {/* Quick filters */}
      <div className="flex flex-wrap gap-2 text-xs">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider self-center mr-1">Quick Filters:</span>
        {[
          { label: 'Show NLP', val: 'NLP' },
          { label: 'Show CNN', val: 'CNN' },
          { label: 'Show IoT', val: 'IoT' },
          { label: 'Reset Graph', val: '' }
        ].map((btn, idx) => (
          <button
            key={idx}
            onClick={() => { setQuery(btn.val); loadGraph(btn.val); }}
            className="px-3 py-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-border-light dark:border-border-dark text-slate-500 hover:text-slate-200"
          >
            {btn.label}
          </button>
        ))}
      </div>

      {/* Main Viewport Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-230px)] min-h-[480px]">
        
        {/* SVG Graphic Canvas */}
        <div className="lg:col-span-2 glass-card rounded-2xl border border-border-light dark:border-border-dark overflow-hidden relative bg-slate-950/20">
          <div className="absolute top-3 left-3 flex gap-2">
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-white/5 border border-white/5 text-[9px] uppercase font-bold text-slate-400">
              Interactive 2D Visualizer
            </span>
          </div>

          {loading ? (
            <div className="flex items-center justify-center h-full">
              <p className="text-xs text-slate-500 animate-pulse">Running semantic layout filters...</p>
            </div>
          ) : (
            <svg className="w-full h-full min-h-[420px]" viewBox="0 0 700 500">
              {/* Draw Edges */}
              {edges.map((e, idx) => {
                const sourceNode = nodes.find(n => n.id === e.source);
                const targetNode = nodes.find(n => n.id === e.target);
                if (!sourceNode || !targetNode) return null;

                const isHighlighted = selectedNode && (selectedNode.id === e.source || selectedNode.id === e.target);

                return (
                  <g key={idx}>
                    <line
                      x1={sourceNode.x}
                      y1={sourceNode.y}
                      x2={targetNode.x}
                      y2={targetNode.y}
                      stroke={isHighlighted ? '#8b5cf6' : '#475569'}
                      strokeWidth={isHighlighted ? 2.5 : 1}
                      className={isHighlighted ? 'animated-dash-line' : ''}
                      opacity={selectedNode ? (isHighlighted ? 1.0 : 0.2) : 0.6}
                    />
                    {/* Tiny edge labels in midpoints */}
                    <text
                      x={(sourceNode.x + targetNode.x) / 2}
                      y={(sourceNode.y + targetNode.y) / 2 - 4}
                      fill="#64748b"
                      fontSize={8}
                      textAnchor="middle"
                      opacity={isHighlighted ? 1.0 : 0.15}
                    >
                      {e.relation}
                    </text>
                  </g>
                );
              })}

              {/* Draw Nodes */}
              {nodes.map((n) => {
                const isSelected = selectedNode?.id === n.id;
                const isRelated = selectedNode && edges.some(e => 
                  (e.source === selectedNode.id && e.target === n.id) || 
                  (e.target === selectedNode.id && e.source === n.id)
                );

                let nodeColor = '#3b82f6'; // student: blue
                if (n.type === 'Guide') nodeColor = '#8b5cf6'; // violet
                if (n.type === 'Project') nodeColor = '#ec4899'; // pink
                if (n.type === 'Dataset') nodeColor = '#10b981'; // emerald
                if (n.type === 'Technology') nodeColor = '#f97316'; // orange

                return (
                  <g
                    key={n.id}
                    className="cursor-pointer group"
                    onClick={() => handleNodeClick(n)}
                  >
                    {/* Outer Glow ring */}
                    <circle
                      cx={n.x}
                      cy={n.y}
                      r={isSelected ? 22 : 16}
                      fill={nodeColor}
                      fillOpacity={0.15}
                      stroke={nodeColor}
                      strokeWidth={isSelected ? 2 : 0}
                      className="transition-all duration-300"
                    />
                    
                    {/* Inner core circle */}
                    <circle
                      cx={n.x}
                      cy={n.y}
                      r={isSelected ? 10 : 8}
                      fill={nodeColor}
                      className="transition-all duration-300"
                    />

                    {/* Node Text Label */}
                    <text
                      x={n.x}
                      y={n.y + (isSelected ? 32 : 25)}
                      fill={isSelected ? '#ffffff' : (isRelated ? '#cbd5e1' : '#64748b')}
                      fontSize={isSelected ? 10 : 9}
                      fontWeight={isSelected ? 'bold' : 'normal'}
                      textAnchor="middle"
                      opacity={selectedNode ? (isSelected || isRelated ? 1.0 : 0.3) : 1.0}
                    >
                      {n.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          )}
        </div>

        {/* Audit Inspector side panel */}
        <div className="glass-card p-5 rounded-2xl border border-border-light dark:border-border-dark flex flex-col gap-4 text-xs h-full overflow-y-auto">
          <h3 className="font-semibold text-sm border-b border-border-light dark:border-border-dark pb-2 font-display">Ecosystem Inspector</h3>
          
          {selectedNode ? (
            <div className="flex flex-col gap-4 animate-fade-in">
              <div className="flex items-center gap-2 p-3 bg-slate-800/20 border border-border-light dark:border-border-dark rounded-xl">
                {getNodeIcon(selectedNode.type)}
                <div>
                  <h4 className="font-bold text-sm font-display text-slate-800 dark:text-slate-100">{selectedNode.label}</h4>
                  <span className="text-[9px] uppercase font-extrabold text-slate-400 tracking-wider">{selectedNode.type}</span>
                </div>
              </div>

              {/* Node properties */}
              <div className="flex flex-col gap-2">
                <span className="font-bold uppercase text-[9px] text-slate-400 tracking-wider border-b border-border-light dark:border-border-dark pb-1">Entity Details</span>
                {selectedNode.area && <p><strong>Research Area:</strong> {selectedNode.area}</p>}
                {selectedNode.dept && <p><strong>Department:</strong> {selectedNode.dept}</p>}
                {selectedNode.domain && <p><strong>Focus Domain:</strong> {selectedNode.domain}</p>}
                {selectedNode.size && <p><strong>File Volume:</strong> {selectedNode.size}</p>}
              </div>

              {/* Node relationships list */}
              <div className="flex flex-col gap-2">
                <span className="font-bold uppercase text-[9px] text-slate-400 tracking-wider border-b border-border-light dark:border-border-dark pb-1">Ecosystem Relations ({getSelectedNodeEdges().length})</span>
                <div className="flex flex-col gap-1.5">
                  {getSelectedNodeEdges().map((e, idx) => {
                    const otherNodeId = e.source === selectedNode.id ? e.target : e.source;
                    const otherNode = nodes.find(n => n.id === otherNodeId);
                    if (!otherNode) return null;
                    
                    return (
                      <div key={idx} className="p-2 bg-slate-800/10 border border-border-light dark:border-border-dark rounded-lg flex items-center justify-between text-[10px]">
                        <span>{e.source === selectedNode.id ? `outputs ${e.relation} to` : `receives ${e.relation} from`}</span>
                        <strong className="text-slate-700 dark:text-slate-300 truncate max-w-[120px]">{otherNode.label}</strong>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            <p className="text-slate-500 py-4 text-center leading-relaxed">
              Click any node in the interactive graph canvas to review metadata lineages, research scopes, and connected nodes.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
