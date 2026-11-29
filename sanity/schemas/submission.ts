import { defineType, defineField } from 'sanity';

export const submission = defineType({
    name: 'submission',
    title: '📬 User Submissions',
    type: 'document',
    icon: () => '📬',
    fields: [
        defineField({
            name: 'category',
            title: 'Category',
            type: 'string',
            description: 'What type of submission this is',
            readOnly: true,
            options: {
                list: [
                    { title: 'Place Suggestion', value: 'place' },
                    { title: 'Signature', value: 'signature' },
                    { title: 'Proposal Response', value: 'proposal' },
                ],
            },
        }),
        defineField({
            name: 'response',
            title: 'Response',
            type: 'string',
            description: 'The user\'s submitted response',
            readOnly: true,
        }),
        defineField({
            name: 'name',
            title: 'Signed Name',
            type: 'string',
            readOnly: true,
        }),
        defineField({
            name: 'answer',
            title: 'Answer',
            type: 'string',
            readOnly: true,
        }),
        defineField({
            name: 'startDate',
            title: 'Official Start Date',
            type: 'datetime',
            readOnly: true,
        }),
        defineField({
            name: 'noCount',
            title: '"No" Clicks Before Yes',
            type: 'number',
            readOnly: true,
        }),
        defineField({
            name: 'submittedAt',
            title: 'Submitted At',
            type: 'datetime',
            description: 'When this was submitted',
            readOnly: true,
        }),
    ],
    orderings: [
        {
            title: 'Newest first',
            name: 'newest',
            by: [{ field: 'submittedAt', direction: 'desc' }],
        },
    ],
    preview: {
        select: {
            category: 'category',
            submittedAt: 'submittedAt',
            response: 'response',
            name: 'name',
            answer: 'answer',
        },
        prepare({ category, submittedAt, response, name, answer }) {
            const categoryLabels: Record<string, string> = {
                place: '🗺️ Place Suggestion',
                signature: '✍️ Signature',
                proposal: '💍 Proposal Response',
            };
            const detail = name || answer || response || 'Nothing attached';
            const when = submittedAt
                ? new Date(submittedAt).toLocaleString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                      hour: 'numeric',
                      minute: '2-digit',
                  })
                : 'No date';

            return {
                title: categoryLabels[category] || category || 'Unknown Submission',
                subtitle: `“${detail}” — ${when}`,
            };
        },
    },
});
