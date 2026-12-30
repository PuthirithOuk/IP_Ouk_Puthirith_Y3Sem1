import { Controller, Get, Param, ParseIntPipe, Query } from '@nestjs/common';
import { CacheFor, Revalidate } from '../common/cache-control.js';
import { BooksService } from './books.service.js';
import { ListBooksQuery } from './dto/list-books.query.js';

@Controller()
export class BooksController {
  constructor(private readonly books: BooksService) {}

  // The eight genres change only when the library adds a new shelf
  @Get('genres')
  @CacheFor(86400)
  genres() {
    return this.books.genres();
  }

  // Public, but a new book can arrive at any time
  @Get('books')
  @Revalidate()
  list(@Query() query: ListBooksQuery) {
    return this.books.list(query);
  }

  // Public, but "available" changes with every reservation
  @Get('books/:id')
  @Revalidate()
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.books.findOne(id);
  }
}
