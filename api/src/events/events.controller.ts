import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { EventsService } from './events.service.js';
import { CreateEventDto } from './dto/create-event.dto.js';
import { UpdateEventDto } from './dto/update-event.dto.js';
import { ListEventsQuery } from './dto/list-events.query.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { Roles, RolesGuard } from '../auth/roles.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import type { AuthUser } from '../auth/auth-user.js';

export const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2 MB

// The controller maps HTTP to service calls: no business rules here.
@ApiTags('Events')
@Controller('events')
export class EventsController {
  constructor(private readonly events: EventsService) {}

  @Get()
  findAll(@Query() query: ListEventsQuery) {
    return this.events.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.events.findOne(id);
  }

  // Reading is public. Writing needs a token (401 without) and the ORGANISER role (403 without).
  @Post() // 201 Created by default
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(['ORGANISER'])
  create(@Body() dto: CreateEventDto, @CurrentUser() user: AuthUser) {
    return this.events.create(dto, user);
  }

  @Patch(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(['ORGANISER'])
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateEventDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.events.update(id, dto, user);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @HttpCode(204) // success, nothing to send back
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(['ORGANISER'])
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: AuthUser,
  ) {
    await this.events.remove(id, user);
  }

  // TODO B1: POST /events/:id/image, for the event's own organiser.
  // - FileInterceptor('image') with limits: at most 1 file of MAX_IMAGE_BYTES (larger: 413)
  // - @UploadedFile() with a ParseFilePipeBuilder that only accepts PNG, JPEG and WebP
  // - then this.events.setImage(id, file, user)
  // Add @ApiConsumes('multipart/form-data') and @ApiBody so /docs shows a file picker.
}
