import * as d3 from 'd3';

const TRANSITION_TIME = 800;
const PIN_SIZE = 8;
const LINE_COLOR = "#00CDB7";

export function createThumbPin(svg, pos, color = LINE_COLOR) {
  const ellipse = svg
    .append("ellipse")
    .attr("rx", PIN_SIZE)
    .attr("ry", PIN_SIZE)
    .attr("cx", pos[0])
    .attr("cy", pos[1])
    .attr("fill", color)
    .attr("stroke", "#000")
    .attr("stroke-width", 2)
    .attr("opacity", 0);

  ellipse.transition().duration(TRANSITION_TIME).attr("opacity", 1);

  return ellipse;
}

export function createLine(svg, pos1, pos2, delay = 0) {
  const line = svg
    .append("line")
    .style("stroke", LINE_COLOR)
    .style("stroke-width", 4)
    .attr("x1", pos1[0])
    .attr("y1", pos1[1])
    .attr("x2", pos1[0])
    .attr("y2", pos1[1]);

  line
    .transition()
    .delay(delay)
    .duration(TRANSITION_TIME * 2)
    .ease(d3.easeSinInOut)
    .attr("x2", pos2[0])
    .attr("y2", pos2[1]);

  return line;
}

export function addOrUpdateLine(svg, lineData, startPos, endPos) {
  if (!lineData.line) {
    lineData.line = createLine(svg, startPos, endPos, 0);
  } else {
    lineData.line
      .transition()
      .duration(TRANSITION_TIME)
      .attr("x1", startPos[0])
      .attr("y1", startPos[1])
      .attr("x2", endPos[0])
      .attr("y2", endPos[1]);
  }
  lineData.startingPos = startPos;
  lineData.endingPos = endPos;
}

export function addOrUpdateThumbPin(svg, thumbPin, color = LINE_COLOR) {
  if (!thumbPin.ellipse) {
    thumbPin.ellipse = createThumbPin(svg, thumbPin.pos, color);
  } else {
    thumbPin.ellipse
      .transition()
      .duration(TRANSITION_TIME)
      .attr("cx", thumbPin.pos[0])
      .attr("cy", thumbPin.pos[1]);
  }
}