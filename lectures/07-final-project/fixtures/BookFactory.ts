// Creates books through the admin API and deletes them after the test.
// Tests never depend on seeded books whose stock other tests change.
import type { BookNestApi } from '../api/BookNestApi';
import { expectBody } from '../api/response';
import type { Book, BookInput } from '../api/types';
import { buildBook } from '../test-data/factories';

export class BookFactory {
	private readonly ids = new Set<number>();
	private readonly titles = new Set<string>();

	constructor(private readonly adminApi: BookNestApi) {}

	/** A fresh, unique book. Any field can be overridden: create({ price: 49.99 }). */
	async create(overrides: Partial<BookInput> = {}): Promise<Book> {
		const book = await expectBody<Book>(await this.adminApi.books.create(buildBook(overrides)), 201);
		this.ids.add(book.id);
		return book;
	}

	/** Several books at once. The result has one Book per entry: const [a, b] = await createMany([{}, {}]). */
	async createMany<const T extends readonly Partial<BookInput>[]>(overrides: T): Promise<{ [K in keyof T]: Book }> {
		const books: Book[] = [];
		for (const override of overrides) books.push(await this.create(override));
		return books as { [K in keyof T]: Book };
	}

	/** The current state of a book, e.g. to check its stock after an order. */
	async get(id: number): Promise<Book> {
		return expectBody<Book>(await this.adminApi.books.get(id), 200);
	}

	/** For a book the test created itself (e.g. an API test checking the create call). */
	track(id: number): void {
		this.ids.add(id);
	}

	/** For books the test creates some other way (through the admin UI): deleted by title. */
	trackByTitle(title: string): void {
		this.titles.add(title);
	}

	async cleanUp(): Promise<void> {
		for (const title of this.titles) {
			const response = await this.adminApi.books.list({ search: title });
			for (const book of (await response.json()) as Book[]) {
				if (book.title === title) this.ids.add(book.id);
			}
		}
		// 404 is fine: the test may have deleted the book itself (admin "Delete" test).
		for (const id of this.ids) await this.adminApi.books.delete(id);
	}
}
