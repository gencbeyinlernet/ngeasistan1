import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { MindMapData } from '../types';
import { Maximize } from 'lucide-react';

interface MindMapGraphProps {
  data: MindMapData;
  onNodeToggle: (nodeId: string) => void;
}

const MindMapGraph: React.FC<MindMapGraphProps> = ({ data, onNodeToggle }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [zoomLevel, setZoomLevel] = useState(1);

  // D3 Configurations
  const width = 1200;
  const height = 800;
  const margin = { top: 40, right: 120, bottom: 40, left: 120 };

  useEffect(() => {
    if (!svgRef.current || !wrapperRef.current) return;

    // Clear previous render
    d3.select(svgRef.current).selectAll('*').remove();

    const root = d3.hierarchy<MindMapData>(data);
    
    // Layout
    const treeLayout = d3.tree<MindMapData>()
        .size([height, width - 300])
        .separation((a, b) => (a.parent === b.parent ? 1.5 : 2)); // More space between nodes
    
    treeLayout(root);

    // Zoom setup
    const zoom = d3.zoom<SVGSVGElement, unknown>()
        .scaleExtent([0.1, 4])
        .on('zoom', (event) => {
            g.attr('transform', event.transform);
            setZoomLevel(event.transform.k);
        });

    const svg = d3.select(svgRef.current)
        .attr('width', '100%')
        .attr('height', '100%')
        .style('cursor', 'grab')
        .call(zoom)
        .on('dblclick.zoom', null); // Disable double click zoom
        
    const g = svg.append('g')
        .attr('transform', `translate(${margin.left},${margin.top})`);

    // --- Links ---
    const linkGenerator = d3.linkHorizontal<d3.HierarchyPointLink<MindMapData>, d3.HierarchyPointNode<MindMapData>>()
        .x(d => d.y)
        .y(d => d.x);

    const visibleNodes: d3.HierarchyPointNode<MindMapData>[] = [];
    const visibleLinks: d3.HierarchyPointLink<MindMapData>[] = [];

    const traverse = (node: d3.HierarchyPointNode<MindMapData>) => {
        visibleNodes.push(node);
        if (node.children) {
             node.children.forEach(child => {
                 visibleLinks.push({ source: node, target: child });
             });
             
             if (!node.data.collapsed) {
                node.children.forEach(traverse);
             }
        }
    };
    traverse(root);

    // Render Links
    g.selectAll('.link')
        .data(visibleLinks)
        .enter()
        .append('path')
        .attr('class', 'link')
        .attr('fill', 'none')
        .attr('stroke', d => d.target.data.color || '#cbd5e1') // Link color matches target node
        .attr('stroke-width', 2)
        .attr('stroke-opacity', 0.6)
        .attr('d', linkGenerator);

    // Render Nodes
    const node = g.selectAll('.node')
        .data(visibleNodes)
        .enter()
        .append('g')
        .attr('class', 'node')
        .attr('transform', d => `translate(${d.y},${d.x})`);

    // Node Shadows (Glow effect)
    node.append('circle')
        .attr('r', 12)
        .attr('fill', d => d.data.color || '#6366f1')
        .attr('opacity', 0.2)
        .attr('filter', 'blur(4px)');

    // Main Node Circle
    node.append('circle')
        .attr('r', 8)
        .attr('fill', d => d.data.collapsed && d.children ? '#fff' : (d.data.color || '#6366f1'))
        .attr('stroke', d => d.data.color || '#6366f1')
        .attr('stroke-width', 3)
        .style('cursor', 'pointer')
        .style('transition', 'all 0.3s ease')
        .on('mouseover', function() {
            d3.select(this).attr('r', 10);
        })
        .on('mouseout', function() {
            d3.select(this).attr('r', 8);
        })
        .on('click', (event, d) => {
            event.stopPropagation();
            if (d.children && d.children.length > 0) {
                 onNodeToggle(d.data.id);
            }
        });
    
    // Add a small dot inside if collapsed to indicate hidden children
    node.filter(d => !!(d.data.collapsed && d.children))
        .append('circle')
        .attr('r', 3)
        .attr('fill', d => d.data.color || '#6366f1')
        .style('pointer-events', 'none');

    // Labels Background (for better readability)
    node.append('text')
        .attr('dy', 4)
        .attr('x', d => d.children && !d.data.collapsed ? -16 : 16)
        .style('text-anchor', d => d.children && !d.data.collapsed ? 'end' : 'start')
        .text(d => d.data.name)
        .style('font-size', '13px')
        .style('font-weight', '600')
        .style('font-family', 'Inter, sans-serif')
        .style('stroke', 'white')
        .style('stroke-width', 4)
        .style('stroke-opacity', 0.8)
        .style('opacity', 0.9);

    // Actual Labels
    node.append('text')
        .attr('dy', 4)
        .attr('x', d => d.children && !d.data.collapsed ? -16 : 16)
        .style('text-anchor', d => d.children && !d.data.collapsed ? 'end' : 'start')
        .text(d => d.data.name)
        .style('font-size', '13px')
        .style('font-weight', '600')
        .style('font-family', 'Inter, sans-serif')
        .style('fill', '#334155'); // Slate-700
    
  }, [data, onNodeToggle]);

  const centerMap = () => {
       if(!svgRef.current) return;
       const svg = d3.select(svgRef.current);
       svg.transition().duration(750).call(
           // @ts-ignore
           d3.zoom().transform, 
           d3.zoomIdentity.translate(width/2 - 150, height/2).scale(1)
       );
  };

  return (
    <div ref={wrapperRef} className="w-full h-full relative bg-slate-50 overflow-hidden">
        {/* Modern Grid Background */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-[0.03]">
            <defs>
                <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                    <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="1"/>
                </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>

      <svg ref={svgRef} className="w-full h-full z-10 relative touch-none"></svg>
      
      <div className="absolute bottom-6 right-6 flex flex-col gap-2 z-20">
        <div className="bg-white/90 backdrop-blur border border-gray-200 shadow-xl rounded-xl p-2 text-xs text-center text-gray-500 font-medium">
           Zoom: {Math.round(zoomLevel * 100)}%
        </div>
        <button 
            className="p-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-xl shadow-indigo-200 transition-all hover:scale-105 active:scale-95"
            title="Ortala"
            onClick={centerMap}
        >
            <Maximize size={20} />
        </button>
      </div>
    </div>
  );
};

export default MindMapGraph;
