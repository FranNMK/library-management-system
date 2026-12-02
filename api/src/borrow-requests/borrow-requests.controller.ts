import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  Query,
  UseGuards,
  ParseIntPipe,
  Request,
} from '@nestjs/common';
import { BorrowRequestsService } from './borrow-requests.service.js';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto.js';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { Role, BorrowStatus } from '@prisma/client';

interface AuthRequest extends Request {
  user: { id: number; email: string; role: Role };
}

@Controller('borrow-requests')
@UseGuards(JwtAuthGuard)
export class BorrowRequestsController {
  constructor(private readonly service: BorrowRequestsService) {}

  /** POST /borrow-requests — any authenticated patron creates a request */
  @Post()
  create(@Request() req: AuthRequest, @Body() dto: CreateBorrowRequestDto) {
    return this.service.create(req.user.id, dto);
  }

  /** GET /borrow-requests — librarian sees all; patron sees their own */
  @Get()
  findAll(
    @Request() req: AuthRequest,
    @Query('status') status?: BorrowStatus,
  ) {
    if (req.user.role === Role.LIBRARIAN) {
      return this.service.findAll(status);
    }
    return this.service.findByUser(req.user.id);
  }

  /** GET /borrow-requests/:id */
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  /** PATCH /borrow-requests/:id — librarian only */
  @Patch(':id')
  @UseGuards(RolesGuard)
  @Roles(Role.LIBRARIAN)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateBorrowRequestDto,
  ) {
    return this.service.update(id, dto);
  }
}
