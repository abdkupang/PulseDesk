import {
  Controller, Post, Body, UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AiService } from './ai.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Throttle } from '@nestjs/throttler';

@ApiTags('ai')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard)
@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('task-breakdown')
  @Throttle({ default: { limit: 20, ttl: 60000 } })
  @ApiOperation({ summary: 'AI: Break down a task into subtasks' })
  breakdownTask(@Body() body: { title: string; description?: string; context?: string }) {
    return this.aiService.breakdownTask(body.title, body.description, body.context)
      .then(result => ({ result }));
  }

  @Post('sprint-plan')
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @ApiOperation({ summary: 'AI: Generate sprint plan from backlog' })
  planSprint(@Body() body: {
    projectName: string;
    tasks: any[];
    teamSize: number;
    sprintDays: number;
  }) {
    return this.aiService.planSprint(
      body.projectName, body.tasks, body.teamSize, body.sprintDays,
    ).then(result => ({ result }));
  }

  @Post('roadmap')
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @ApiOperation({ summary: 'AI: Generate project roadmap' })
  generateRoadmap(@Body() body: {
    projectName: string;
    description: string;
    timeframe: string;
  }) {
    return this.aiService.generateRoadmap(
      body.projectName, body.description, body.timeframe,
    ).then(result => ({ result }));
  }

  @Post('explain-bug')
  @Throttle({ default: { limit: 30, ttl: 60000 } })
  @ApiOperation({ summary: 'AI: Explain a bug or error message' })
  explainBug(@Body() body: {
    error: string;
    code?: string;
    language?: string;
  }) {
    return this.aiService.explainBug(body.error, body.code, body.language)
      .then(result => ({ result }));
  }

  @Post('generate-docs')
  @Throttle({ default: { limit: 20, ttl: 60000 } })
  @ApiOperation({ summary: 'AI: Generate code documentation' })
  generateDocs(@Body() body: {
    code: string;
    language: string;
    type: string;
  }) {
    return this.aiService.generateDocumentation(body.code, body.language, body.type)
      .then(result => ({ result }));
  }

  @Post('meeting-summary')
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @ApiOperation({ summary: 'AI: Summarize meeting transcript' })
  summarizeMeeting(@Body() body: { transcript: string }) {
    return this.aiService.summarizeMeeting(body.transcript)
      .then(result => ({ result }));
  }

  @Post('chat')
  @Throttle({ default: { limit: 60, ttl: 60000 } })
  @ApiOperation({ summary: 'AI: Chat with PulseDesk AI assistant' })
  chat(@Body() body: {
    message: string;
    history?: Array<{ role: 'user' | 'assistant'; content: string }>;
    context?: string;
  }) {
    return this.aiService.chat(body.message, body.history || [], body.context)
      .then(result => ({ result }));
  }

  @Post('insights')
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @ApiOperation({ summary: 'AI: Generate productivity insights from analytics' })
  generateInsights(@Body() body: { data: any }) {
    return this.aiService.generateInsights(body.data)
      .then(result => ({ result }));
  }
}
