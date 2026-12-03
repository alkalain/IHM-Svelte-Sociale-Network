export type Post = {
	id: number;
	type: 'blog' | 'note';
	title: string;
	excerpt: string;
	author: string;
	role: string;
	date: string;
	tags: string[];
	followed: boolean;
};

export const posts: Post[] = [
	{
		id: 1,
		type: 'blog',
		title: 'Ce que j’ai appris en construisant ma première app Svelte',
		excerpt: 'Trois semaines, un projet de groupe et beaucoup de $state.',
		author: 'Léa Roy',
		role: 'Étudiante · M2 DCISS',
		date: '28 novembre',
		tags: ['Svelte', 'Apprentissage'],
		followed: true
	},
	{
		id: 2,
		type: 'note',
		title: 'Premier entretien demain, des conseils ?',
		excerpt: '',
		author: 'Paul Martin',
		role: 'Junior · Développeur',
		date: '27 novembre',
		tags: ['Entretien'],
		followed: true
	},
	{
		id: 3,
		type: 'blog',
		title: 'Comment j’ai préparé mon CV pour un stage en recherche',
		excerpt: 'Trois pages de brouillon, un seul PDF final, et ce que j’ai gardé.',
		author: 'Sofia Benali',
		role: 'Étudiante · Master',
		date: '25 novembre',
		tags: ['CV', 'Stage'],
		followed: false
	}
];