// Mount every spanning tree figure on the page.
import { MazeFigure } from "./maze-figure.ts";
import { SmallGraphFigure } from "./small-graph-figure.ts";

for (const container of document.querySelectorAll<HTMLElement>(".rst-maze")) new MazeFigure(container);
for (const container of document.querySelectorAll<HTMLElement>(".rst-graph")) new SmallGraphFigure(container);
