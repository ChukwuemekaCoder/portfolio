// The stack section, in one place. Edit the groups and tools here.
// Only tools that already appear on the site or in the resume belong here.
// Logos come from simple-icons at build time (src/components/StackGrid.astro);
// a tool without an entry in `icons` gets a letter tile.
import {
  siAstro,
  siCplusplus,
  siCss,
  siDocker,
  siFastapi,
  siFlask,
  siGithubactions,
  siGooglegemini,
  siHtml5,
  siJavascript,
  siNodedotjs,
  siPostgresql,
  siPython,
  siPytest,
  siReact,
  siRedis,
  siRender,
  siShadcnui,
  siSqlalchemy,
  siSupabase,
  siTailwindcss,
  siTypescript,
  siVercel,
  siVite,
} from 'simple-icons';

export interface Icon {
  path: string;
  hex: string;
}

export type GroupIcon = 'code' | 'layers' | 'cpu' | 'cloud';

export interface StackGroup {
  name: string;
  icon: GroupIcon;
  tools: string[];
}

export const stackCopy = {
  title: 'stack',
  subtitle: 'what I reach for',
};

export const stackGroups: StackGroup[] = [
  {
    name: 'Languages',
    icon: 'code',
    tools: ['Python', 'TypeScript', 'JavaScript', 'C++', 'HTML', 'CSS', 'SQL'],
  },
  {
    name: 'Frameworks',
    icon: 'layers',
    tools: [
      'FastAPI',
      'Flask',
      'SQLAlchemy',
      'React',
      'Vite',
      'Astro',
      'Tailwind',
      'shadcn/ui',
      'Node.js',
      'pytest',
    ],
  },
  {
    name: 'ML and AI',
    icon: 'cpu',
    tools: ['Gemini API', 'LlamaIndex', 'Tesseract', 'PaddleOCR'],
  },
  {
    name: 'Cloud and Data',
    icon: 'cloud',
    tools: [
      'PostgreSQL',
      'Supabase',
      'Redis',
      'Docker',
      'GitHub Actions',
      'Render',
      'Vercel',
      'SendGrid',
    ],
  },
];

const pick = ({ path, hex }: { path: string; hex: string }): Icon => ({ path, hex: `#${hex}` });

/**
 * Tool name → logo. No entry = letter tile. simple-icons has no mark for
 * SendGrid, LlamaIndex, Tesseract or PaddleOCR (it only has the parent
 * PaddlePaddle mark, which is a different project), and SQL is a language, not
 * a product, so it gets a letter tile too.
 * Languages come from the public GitHub repos of ChukwuemekaCoder.
 */
export const icons: Record<string, Icon> = {
  Python: pick(siPython),
  TypeScript: pick(siTypescript),
  JavaScript: pick(siJavascript),
  'C++': pick(siCplusplus),
  HTML: pick(siHtml5),
  CSS: pick(siCss),
  FastAPI: pick(siFastapi),
  Flask: pick(siFlask),
  SQLAlchemy: pick(siSqlalchemy),
  React: pick(siReact),
  Vite: pick(siVite),
  Astro: pick(siAstro),
  Tailwind: pick(siTailwindcss),
  'shadcn/ui': pick(siShadcnui),
  'Node.js': pick(siNodedotjs),
  pytest: pick(siPytest),
  'Gemini API': pick(siGooglegemini),
  PostgreSQL: pick(siPostgresql),
  Supabase: pick(siSupabase),
  Redis: pick(siRedis),
  Docker: pick(siDocker),
  'GitHub Actions': pick(siGithubactions),
  Render: pick(siRender),
  Vercel: pick(siVercel),
};
