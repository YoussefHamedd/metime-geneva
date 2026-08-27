import { Controller, Get, Param } from '@nestjs/common';
import { ContentService } from './content.service';

@Controller()
export class ContentController {
  constructor(private content: ContentService) {}

  @Get('posts')
  posts() {
    return this.content.posts();
  }

  @Get('posts/:id')
  post(@Param('id') id: string) {
    return this.content.post(id);
  }

  @Get('gallery')
  gallery() {
    return this.content.gallery();
  }

  @Get('offers')
  offers() {
    return this.content.offers();
  }
}
