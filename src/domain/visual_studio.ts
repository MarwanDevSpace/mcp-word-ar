import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { getPackageRoot } from '../config/index.js';
import { FileOperationError } from '../core/errors.js';
import { type PageDesignTheme } from '../design/themes.js';
import { findWorkingPython } from './python_runtime.js';

export type VisualType =
  | 'bar_chart'
  | 'line_chart'
  | 'donut_chart'
  | 'radar_chart'
  | 'matrix_2x2'
  | 'timeline_graphic'
  | 'grouped_comparison'
  | 'process_flow'
  | 'architecture_diagram'
  | 'cover_banner';

export type BannerMotif =
  | 'islamic_geometric'
  | 'tech_grid'
  | 'executive_waves'
  | 'academic_ribbon'
  | 'minimal_architectural';

export interface VisualStudioRequest {
  visualType: VisualType;
  outputImagePath: string;
  theme: PageDesignTheme;
  direction?: 'rtl' | 'ltr';
  title?: string;
  subtitle?: string;
  source?: string;
  widthPx?: number;
  heightPx?: number;
  dpi?: number;
  motif?: BannerMotif;
  chartData?: {
    labels: string[];
    series: Array<{ name: string; values: number[]; colorHex?: string }>;
    orientation?: 'vertical' | 'horizontal';
    unit?: string;
    centerLabel?: string;
    maxValue?: number;
  };
  matrixData?: {
    xAxisLabel: string;
    yAxisLabel: string;
    quadrants: [string, string, string, string]; // [topRight, topLeft, bottomRight, bottomLeft]
    points: Array<{ label: string; x: number; y: number; colorHex?: string }>;
  };
  comparisonData?: {
    labels: string[];
    beforeName: string;
    afterName: string;
    beforeValues: number[];
    afterValues: number[];
    unit?: string;
  };
  steps?: Array<{
    title: string;
    description?: string;
    badge?: string;
    accentHex?: string;
  }>;
  layers?: Array<{
    name: string;
    components: string[];
    accentHex?: string;
  }>;
}

export interface VisualStudioResult {
  status: 'ok';
  visualType: VisualType;
  outputPath: string;
  widthPx: number;
  heightPx: number;
  fontUsed: string;
}

/**
 * Generates publication-grade, Arabic-shaped high-DPI PNG charts, diagrams, or geometric
 * cover banners via the bundled `python/visual_studio.py` engine using stdin JSON (no temp files).
 */
export function runPythonVisualStudio(req: VisualStudioRequest): VisualStudioResult {
  const pythonBin = findWorkingPython(['PIL', 'matplotlib', 'arabic_reshaper', 'bidi']);
  if (!pythonBin) {
    throw new FileOperationError(
      'Python Visual Studio requires Python with Pillow, matplotlib, arabic_reshaper, and python-bidi installed. None was found.'
    );
  }

  const scriptPath = path.join(getPackageRoot(), 'python', 'visual_studio.py');
  const payload = JSON.stringify({
    visualType: req.visualType,
    outputImagePath: req.outputImagePath,
    palette: req.theme.colors,
    direction: req.direction ?? 'rtl',
    title: req.title,
    subtitle: req.subtitle,
    source: req.source,
    widthPx: req.widthPx,
    heightPx: req.heightPx,
    dpi: req.dpi ?? 220,
    motif: req.motif,
    chartData: req.chartData,
    matrixData: req.matrixData,
    comparisonData: req.comparisonData,
    steps: req.steps,
    layers: req.layers,
  });

  const stdout = execFileSync(pythonBin, [scriptPath], {
    input: payload,
    encoding: 'utf8',
    timeout: 60000,
    stdio: ['pipe', 'pipe', 'pipe'],
  });

  const parsed = JSON.parse(stdout.trim()) as VisualStudioResult;
  if (!parsed || parsed.status !== 'ok') {
    throw new FileOperationError(`Python Visual Studio failed to produce '${req.outputImagePath}'.`);
  }
  return parsed;
}
