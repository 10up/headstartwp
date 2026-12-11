import { expectTypeOf } from 'expect-type';
import { AppEntity, EndpointParams, MenuItemEntity } from '../..';
import { fetchAppSettings, flatToHierarchical } from '../fetchAppSettings';
import { setHeadstartWPConfig } from '../../../utils';

describe('fetchAppSettings', () => {
	beforeAll(() => {
		setHeadstartWPConfig({
			sourceUrl: 'https://js1.10up.com',
			useWordPressPlugin: true,
		});
	});

	it('allows overriding types', async () => {
		interface MyAppEntity extends AppEntity {
			myCustomSetting: string;
		}

		interface Params extends EndpointParams {
			includeCustomSettings: boolean;
		}

		const { data } = await fetchAppSettings<MyAppEntity, Params>({
			params: {
				includeCustomSettings: true,
			},
		});

		expectTypeOf(data).toMatchTypeOf<
			| {
					myCustomSetting: string;
			  }
			| undefined
		>();
	});
});

describe('flatToHierarchical', () => {
	const menuData: Array<MenuItemEntity> = [
		{
			// @ts-expect-error to be fixed in next major release
			ID: '89-en',
			title: 'Privacy Policy',
			slug: 'privacy-policy',
			post_parent: '0',
			guid: 'http://localhost:8888/?p=89',
			menu_item_parent: '0',
			object_id: 'page',
			url: 'http://localhost:8888/privacy-policy/',
			target: '',
			attr_title: '',
			description: '',
			classes: [''],
			menu_order: 1,
			order: 1,
			post_type: 'nav_menu_item',
			post_mime_type: '',
			object: 'page',
			type: 'post_type',
			type_label: 'Page',
			children: [],
		},
		{
			ID: 90,
			title: 'Sample Page 9',
			slug: '',
			post_parent: '89-en',
			guid: 'http://localhost:8888/?p=90',
			menu_item_parent: '89-en',
			object_id: 'page',
			url: 'http://localhost:8888/',
			target: '',
			attr_title: '',
			description: '',
			classes: [''],
			menu_order: 2,
			order: 2,
			post_type: 'nav_menu_item',
			post_mime_type: '',
			object: 'page',
			type: 'post_type',
			type_label: 'Page',
			children: [],
		},
		{
			ID: 91,
			title: 'Ut quae sed exercitationem 8',
			slug: 'ut-quae-sed-exercitationem',
			post_parent: '90',
			guid: 'http://localhost:8888/?p=91',
			menu_item_parent: '90',
			object_id: 'post',
			url: 'http://localhost:8888/ut-quae-sed-exercitationem/',
			target: '',
			attr_title: '',
			description: '',
			classes: [''],
			menu_order: 3,
			order: 3,
			post_type: 'nav_menu_item',
			post_mime_type: '',
			object: 'post',
			type: 'post_type',
			type_label: 'Post',
			children: [],
		},
		{
			ID: 92,
			title: 'Dolor praesentium nihil quis 2',
			slug: 'dolor-praesentium-nihil-quis',
			post_parent: '0',
			guid: 'http://localhost:8888/?p=92',
			menu_item_parent: '0',
			object_id: 'post',
			url: 'http://localhost:8888/dolor-praesentium-nihil-quis/',
			target: '',
			attr_title: '',
			description: '',
			classes: [''],
			menu_order: 4,
			order: 4,
			post_type: 'nav_menu_item',
			post_mime_type: '',
			object: 'post',
			type: 'post_type',
			type_label: 'Post',
			children: [],
		},
	];

	it('converts flat menu data to hierarchical', () => {
		expect(flatToHierarchical(menuData)).toMatchObject([
			{
				ID: '89-en',
				title: 'Privacy Policy',
				slug: 'privacy-policy',
				post_parent: '0',
				guid: 'http://localhost:8888/?p=89',
				menu_item_parent: '0',
				object_id: 'page',
				url: 'http://localhost:8888/privacy-policy/',
				target: '',
				attr_title: '',
				description: '',
				classes: [''],
				post_type: 'nav_menu_item',
				post_mime_type: '',
				object: 'page',
				type: 'post_type',
				type_label: 'Page',
				children: [
					{
						ID: 90,
						title: 'Sample Page 9',
						slug: '',
						post_parent: '89-en',
						guid: 'http://localhost:8888/?p=90',
						menu_item_parent: '89-en',
						object_id: 'page',
						url: 'http://localhost:8888/',
						target: '',
						attr_title: '',
						description: '',
						classes: [''],
						post_type: 'nav_menu_item',
						post_mime_type: '',
						object: 'page',
						type: 'post_type',
						type_label: 'Page',
						children: [
							{
								ID: 91,
								title: 'Ut quae sed exercitationem 8',
								slug: 'ut-quae-sed-exercitationem',
								post_parent: '90',
								guid: 'http://localhost:8888/?p=91',
								menu_item_parent: '90',
								object_id: 'post',
								url: 'http://localhost:8888/ut-quae-sed-exercitationem/',
								target: '',
								attr_title: '',
								description: '',
								classes: [''],
								post_type: 'nav_menu_item',
								post_mime_type: '',
								object: 'post',
								type: 'post_type',
								type_label: 'Post',
								children: [],
							},
						],
					},
				],
			},
			{
				ID: 92,
				title: 'Dolor praesentium nihil quis 2',
				slug: 'dolor-praesentium-nihil-quis',
				post_parent: '0',
				guid: 'http://localhost:8888/?p=92',
				menu_item_parent: '0',
				object_id: 'post',
				url: 'http://localhost:8888/dolor-praesentium-nihil-quis/',
				target: '',
				attr_title: '',
				description: '',
				classes: [''],
				post_type: 'nav_menu_item',
				post_mime_type: '',
				object: 'post',
				type: 'post_type',
				type_label: 'Post',
				children: [],
			},
		]);
	});
});
describe('flatToHierarchical menu order', () => {
	// A flat WordPress menu, in menu order. IDs run against the menu order on purpose, because
	// the nesting groups items by ID.
	const item = (ID: number, parent: number, title: string) =>
		({
			ID,
			title,
			menu_item_parent: String(parent),
			post_parent: String(parent),
			children: [],
		}) as unknown as MenuItemEntity;

	const titles = (items: MenuItemEntity[] = []): unknown[] =>
		items.map((i) => (i.children?.length ? [i.title, titles(i.children)] : i.title));

	it('keeps the WordPress order at every nesting level (#948)', () => {
		const flat = [
			item(50, 0, 'Level 1'),
			item(40, 50, 'Level 2'),
			item(30, 40, 'Level 3 first'),
			item(20, 40, 'Level 3 second'),
			item(19, 20, 'Level 4 first'),
			item(10, 20, 'Level 4 second'),
		];

		expect(titles(flatToHierarchical(flat))).toEqual([
			[
				'Level 1',
				[
					[
						'Level 2',
						['Level 3 first', ['Level 3 second', ['Level 4 first', 'Level 4 second']]],
					],
				],
			],
		]);
	});
});
