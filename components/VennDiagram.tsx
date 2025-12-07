import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { JoinType } from '../types';

interface VennDiagramProps {
  joinType: JoinType;
  width?: number;
  height?: number;
}

const VennDiagram: React.FC<VennDiagramProps> = ({ joinType, width = 400, height = 250 }) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const circleRadius = 80;
    const cx1 = width / 2 - 50;
    const cy1 = height / 2;
    const cx2 = width / 2 + 50;
    const cy2 = height / 2;

    // Define defs for masks/clips if needed, but simple paths work well for this.
    
    // Base Colors
    const colorA = "#3b82f6"; // Blue-500
    const colorB = "#ef4444"; // Red-500
    const activeOpacity = 0.8;
    const inactiveOpacity = 0.1;

    // Draw Labels
    svg.append("text")
      .attr("x", cx1 - circleRadius)
      .attr("y", cy1 - circleRadius - 10)
      .attr("class", "text-sm font-bold fill-blue-600")
      .text("Set A (Customers)");

    svg.append("text")
      .attr("x", cx2 + 20)
      .attr("y", cy2 - circleRadius - 10)
      .attr("class", "text-sm font-bold fill-red-600")
      .text("Set B (Orders)");

    // Define regions
    // We can simulate regions by layering.
    // Bottom layer: Full circles (faded)
    
    // Left Circle (A)
    const circleA = svg.append("circle")
      .attr("cx", cx1)
      .attr("cy", cy1)
      .attr("r", circleRadius)
      .attr("fill", colorA)
      .attr("opacity", inactiveOpacity)
      .style("mix-blend-mode", "multiply");

    // Right Circle (B)
    const circleB = svg.append("circle")
      .attr("cx", cx2)
      .attr("cy", cy2)
      .attr("r", circleRadius)
      .attr("fill", colorB)
      .attr("opacity", inactiveOpacity)
      .style("mix-blend-mode", "multiply");

    // Intersection Path
    // Calculate intersection points using circle intersection math is complex,
    // simpler to use clipPath for precise D3 work.
    
    const defs = svg.append("defs");

    defs.append("clipPath")
      .attr("id", "clip-circle-a")
      .append("circle")
      .attr("cx", cx1)
      .attr("cy", cy1)
      .attr("r", circleRadius);

    defs.append("clipPath")
      .attr("id", "clip-circle-b")
      .append("circle")
      .attr("cx", cx2)
      .attr("cy", cy2)
      .attr("r", circleRadius);

    // HIGHLIGHT LOGIC
    
    // Highlight A (Left part excluding intersection)
    // Only strictly needed for A-B, but part of Left Join
    const highlightLeft = () => {
       svg.append("circle")
        .attr("cx", cx1)
        .attr("cy", cy1)
        .attr("r", circleRadius)
        .attr("fill", colorA)
        .attr("opacity", activeOpacity)
        // Mask out B to get strictly A-B
        .attr("mask", "url(#mask-cut-b)"); // We need a mask that is white everywhere except circle B black
    };

    // To do precise partial fills without complex paths, we just overlay circles based on logic.
    
    // Strategy:
    // 1. Left Circle element
    // 2. Right Circle element
    // 3. Intersection element
    
    // Intersection shape via clip path
    const intersection = svg.append("circle")
      .attr("cx", cx1)
      .attr("cy", cy1)
      .attr("r", circleRadius)
      .attr("fill", "#8b5cf6") // Purple for intersection
      .attr("clip-path", "url(#clip-circle-b)")
      .attr("opacity", 0); // Hidden by default

    // Re-select for state updates to keep refs handy
    const leftCircleObj = svg.append("circle")
       .attr("cx", cx1)
       .attr("cy", cy1)
       .attr("r", circleRadius)
       .attr("fill", colorA)
       .attr("opacity", 0);

    const rightCircleObj = svg.append("circle")
       .attr("cx", cx2)
       .attr("cy", cy2)
       .attr("r", circleRadius)
       .attr("fill", colorB)
       .attr("opacity", 0);
       
    // Because simple opacity layering makes intersection dark, we draw the intersection explicitly on top.
    const intersectionTop = svg.append("circle")
      .attr("cx", cx1)
      .attr("cy", cy1)
      .attr("r", circleRadius)
      .attr("fill", "#6366f1") // Indigo-500
      .attr("clip-path", "url(#clip-circle-b)")
      .attr("opacity", 0);

    // Update opacities based on join type
    if (joinType === JoinType.INNER) {
      intersectionTop.attr("opacity", activeOpacity);
    } 
    else if (joinType === JoinType.LEFT) {
      leftCircleObj.attr("opacity", activeOpacity);
      // Intersection is implicitly covered by Left Circle, but to show "matching" distinctively?
      // Actually standard Left Join highlights the whole left circle.
      // But standard Venn for Left Join usually colors the whole A circle.
      // However, to be precise, the intersection part contains the "joined" data.
      // Let's just color the whole Left Circle A.
      // Wait, if we color A, and B is transparent, the intersection is just A's color.
      // That is correct for visualization.
    } 
    else if (joinType === JoinType.RIGHT) {
      rightCircleObj.attr("opacity", activeOpacity);
    } 
    else if (joinType === JoinType.FULL) {
      leftCircleObj.attr("opacity", activeOpacity);
      rightCircleObj.attr("opacity", activeOpacity);
      // Intersection will be a mix or we can highlight it
      intersectionTop.attr("opacity", 0.2); // darken it a bit
    }
    else if (joinType === JoinType.LEFT_EXCLUSIVE) {
       // A - B
       // Draw A
       leftCircleObj.attr("opacity", activeOpacity);
       // Mask out intersection visually by drawing a white (background color) intersection on top? 
       // Or better, use a mask. Let's use the clip path approach for robustness.
       
       // Clear previous
       leftCircleObj.attr("opacity", 0);
       
       // Custom path for A - B
       const defs = svg.select("defs");
       const mask = defs.append("mask").attr("id", "mask-exclude-b");
       mask.append("rect").attr("x", 0).attr("y", 0).attr("width", width).attr("height", height).attr("fill", "white");
       mask.append("circle").attr("cx", cx2).attr("cy", cy2).attr("r", circleRadius).attr("fill", "black");
       
       svg.append("circle")
        .attr("cx", cx1)
        .attr("cy", cy1)
        .attr("r", circleRadius)
        .attr("fill", colorA)
        .attr("opacity", activeOpacity)
        .attr("mask", "url(#mask-exclude-b)");
    }

  }, [joinType, width, height]);

  return (
    <div className="flex justify-center items-center py-4 bg-white rounded-xl shadow-sm border border-slate-200">
      <svg ref={svgRef} width={width} height={height} className="overflow-visible" />
    </div>
  );
};

export default VennDiagram;
