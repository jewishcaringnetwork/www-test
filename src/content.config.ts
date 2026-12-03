import { glob } from 'astro/loaders';
import { defineCollection, reference } from 'astro:content';
import { personSchema, storySchema } from './schemas/page.ts';

const stories = defineCollection({
	loader: glob({ pattern: '*.md', base: './content/stories' }),
	schema: ({ image }) => storySchema({ image, reference }),
});

const people = defineCollection({
	loader: glob({ pattern: '*.json', base: './content/people' }),
	schema: ({ image }) => personSchema({ image, reference }),
});

export const collections = { stories, people };
