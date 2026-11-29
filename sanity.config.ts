import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { schemaTypes } from './sanity/schemas';
import { ResetTool } from './sanity/tools/ResetTool';

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || '6gzyu3p8';
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || 'production';

export default defineConfig({
  name: 'vally-love-story',
  title: 'Vally Love Story CMS',
  projectId,
  dataset,
  basePath: '/studio',
  plugins: [structureTool()],
  tools: [
    {
      name: 'reset',
      title: 'Reset',
      component: ResetTool,
    },
  ],
  schema: {
    types: schemaTypes,
  },
});
