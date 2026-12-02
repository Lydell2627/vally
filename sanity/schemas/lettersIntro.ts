import { defineType, defineField } from 'sanity';

export const lettersIntro = defineType({
    name: 'lettersIntro',
    title: '💌 Letters Page',
    type: 'document',
    icon: () => '💌',
    fields: [
        defineField({
            name: 'eyebrow',
            title: 'Eyebrow',
            type: 'string',
            description: 'Small red line above the heading',
            initialValue: 'The words I keep',
        }),
        defineField({
            name: 'title',
            title: 'Heading',
            type: 'string',
            initialValue: 'Letters For You',
            validation: (Rule) => Rule.required(),
        }),
        defineField({
            name: 'subtitle',
            title: 'Subtitle',
            type: 'text',
            rows: 3,
            initialValue:
                "Some things are easier to write than say. These are the ones I couldn't keep to myself.",
        }),
    ],
    preview: {
        prepare() {
            return { title: '💌 Letters Page', subtitle: 'Heading and intro copy' };
        },
    },
});
