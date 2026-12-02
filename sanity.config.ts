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
  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title('Content')
          .items([
            S.listItem()
              .title('📊 Proposal Metrics')
              .id('metrics')
              .child(
                S.document()
                  .schemaType('metrics')
                  .documentId('metrics-singleton')
                  .title('Proposal Metrics')
              ),
            S.listItem()
              .title('📬 User Submissions')
              .id('submissions')
              .child(
                S.documentTypeList('submission')
                  .title('User Submissions')
                  .defaultOrdering([{ field: 'submittedAt', direction: 'desc' }])
              ),
            S.listItem()
              .title('💌 Letters Page')
              .id('lettersIntro')
              .child(
                S.document()
                  .schemaType('lettersIntro')
                  .documentId('lettersIntro-singleton')
                  .title('Letters Page')
              ),
            S.divider(),
            ...S.documentTypeListItems().filter(
              (item) => !['metrics', 'submission', 'lettersIntro'].includes(item.getId() || '')
            ),
          ]),
    }),
  ],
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
