import { defineType, defineField } from 'sanity';

export const letter = defineType({
    name: 'letter',
    title: '💌 Letters',
    type: 'document',
    icon: () => '💌',
    fields: [
        defineField({
            name: 'title',
            title: 'Letter Title',
            type: 'string',
            description: 'e.g. "For the days I don\'t say it enough"',
            validation: (Rule) => Rule.required().max(90),
        }),
        defineField({
            name: 'date',
            title: 'Written On',
            type: 'date',
            description: 'Optional — shown on the letter.',
        }),
        defineField({
            name: 'body',
            title: 'Letter',
            type: 'text',
            rows: 14,
            description: 'Write the full letter. Line breaks are preserved.',
            validation: (Rule) => Rule.required().min(20),
        }),
        defineField({
            name: 'signature',
            title: 'Signature',
            type: 'string',
            description: 'e.g. "Always, me"',
        }),
        defineField({
            name: 'order',
            title: 'Display Order',
            type: 'number',
            description: 'Lower numbers appear first',
            validation: (Rule) => Rule.required().min(0),
        }),
    ],
    orderings: [
        {
            title: 'Display Order',
            name: 'orderAsc',
            by: [{ field: 'order', direction: 'asc' }],
        },
    ],
    preview: {
        select: {
            title: 'title',
            date: 'date',
            body: 'body',
        },
        prepare({ title, date, body }) {
            return {
                title: title || 'Untitled Letter',
                subtitle: `${date ? new Date(date).toLocaleDateString() : 'No date'} — ${body ? body.slice(0, 50) : ''}`,
            };
        },
    },
});
