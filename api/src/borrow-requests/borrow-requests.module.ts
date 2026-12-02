import { Module } from '@nestjs/common';
import { BorrowRequestsService } from './borrow-requests.service.js';
import { BorrowRequestsController } from './borrow-requests.controller.js';
import { PrismaModule } from '../prisma/prisma.module.js';

@Module({
  imports: [PrismaModule],
  controllers: [BorrowRequestsController],
  providers: [BorrowRequestsService],
})
export class BorrowRequestsModule {}
