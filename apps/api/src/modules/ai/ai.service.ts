import { Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

interface AnthropicMessage {
  role: 'user' | 'assistant';
  content: string;
}

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private readonly apiKey: string;
  private readonly model: string;
  private readonly apiUrl = 'https://api.anthropic.com/v1/messages';

  constructor(private readonly config: ConfigService) {
    this.apiKey = config.get('ai.anthropicApiKey') || '';
    this.model = config.get('ai.model') || 'claude-sonnet-4-20250514';
  }

  private async callClaude(
    systemPrompt: string,
    userMessage: string,
    history: AnthropicMessage[] = [],
  ): Promise<string> {
    if (!this.apiKey) {
      throw new ServiceUnavailableException('AI service not configured');
    }

    const messages: AnthropicMessage[] = [
      ...history,
      { role: 'user', content: userMessage },
    ];

    const response = await fetch(this.apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': this.apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: this.model,
        max_tokens: 4096,
        system: systemPrompt,
        messages,
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      this.logger.error(`Anthropic API error: ${err}`);
      throw new ServiceUnavailableException('AI service temporarily unavailable');
    }

    const data = await response.json() as any;
    return data.content[0]?.text || '';
  }

  async breakdownTask(taskTitle: string, taskDescription?: string, context?: string) {
    const system = `You are an expert software engineering project manager at PulseDesk.
Your job is to break down tasks into clear, actionable subtasks with time estimates.
Always respond with structured markdown. Be specific and technical.`;

    const userMsg = `Break down this task into subtasks:
**Task:** ${taskTitle}
${taskDescription ? `**Description:** ${taskDescription}` : ''}
${context ? `**Project Context:** ${context}` : ''}

Provide:
1. A list of specific subtasks (5-10 items)
2. Story point estimate for each (1, 2, 3, 5, 8, 13)
3. Suggested assignee role (Frontend, Backend, Designer, QA)
4. Dependencies between subtasks
5. Total sprint estimate`;

    return this.callClaude(system, userMsg);
  }

  async planSprint(
    projectName: string,
    backlogTasks: any[],
    teamSize: number,
    sprintDays: number,
  ) {
    const system = `You are an Agile sprint planning expert. Help teams plan effective sprints.
Always consider team capacity, task complexity, and dependencies.`;

    const taskList = backlogTasks.map(t =>
      `- ${t.title} (Priority: ${t.priority}, Est: ${t.estimatedHours || '?'}h)`,
    ).join('\n');

    const userMsg = `Plan a sprint for "${projectName}":
**Team size:** ${teamSize} people
**Sprint duration:** ${sprintDays} days
**Available backlog tasks:**
${taskList}

Provide:
1. Recommended tasks for this sprint (with reasoning)
2. Sprint goal statement
3. Risk assessment
4. Capacity calculation
5. Definition of Done criteria`;

    return this.callClaude(system, userMsg);
  }

  async generateRoadmap(projectName: string, description: string, timeframe: string) {
    const system = `You are a product manager expert. Generate detailed project roadmaps.
Structure roadmaps by phases with clear milestones and deliverables.`;

    const userMsg = `Generate a product roadmap for:
**Project:** ${projectName}
**Description:** ${description}
**Timeframe:** ${timeframe}

Include:
1. Phase breakdown with milestones
2. Key features per phase
3. Technical dependencies
4. Risk factors
5. Success metrics for each phase`;

    return this.callClaude(system, userMsg);
  }

  async explainBug(errorMessage: string, codeContext?: string, language?: string) {
    const system = `You are a senior software engineer and debugging expert.
Explain bugs clearly in human-readable language and provide fix recommendations.
Always be specific, practical, and provide code examples.`;

    const userMsg = `Explain this bug/error:
**Error:** ${errorMessage}
${language ? `**Language/Framework:** ${language}` : ''}
${codeContext ? `**Code Context:**\n\`\`\`\n${codeContext}\n\`\`\`` : ''}

Provide:
1. What this error means (plain English)
2. Root cause analysis
3. Step-by-step fix
4. Code example of the fix
5. How to prevent it in the future`;

    return this.callClaude(system, userMsg);
  }

  async generateDocumentation(code: string, language: string, docType: string) {
    const system = `You are a technical writer and senior developer.
Generate clear, comprehensive documentation following industry best practices.`;

    const userMsg = `Generate ${docType} documentation for this ${language} code:
\`\`\`${language}
${code}
\`\`\`

Include:
1. Overview and purpose
2. Parameters/props with types
3. Return values
4. Usage examples
5. Edge cases and notes`;

    return this.callClaude(system, userMsg);
  }

  async summarizeMeeting(transcript: string) {
    const system = `You are an expert meeting facilitator and note-taker.
Create structured, actionable meeting summaries from transcripts.`;

    const userMsg = `Summarize this meeting transcript:
${transcript}

Provide:
1. Meeting objective (1 sentence)
2. Key decisions made
3. Action items (with suggested owner roles)
4. Open questions / blockers
5. Next steps with suggested timelines`;

    return this.callClaude(system, userMsg);
  }

  async chat(message: string, history: AnthropicMessage[], context?: string) {
    const system = `You are PulseDesk AI, an intelligent productivity assistant integrated into the PulseDesk workspace.
You help software teams with: project management, task planning, code review, debugging, documentation, and workflow optimization.
${context ? `Current workspace context: ${context}` : ''}
Be concise, helpful, and action-oriented. Use markdown formatting.`;

    return this.callClaude(system, message, history);
  }

  async generateInsights(analyticsData: any) {
    const system = `You are a data analyst specialized in software team productivity metrics.
Generate actionable insights from team analytics data.`;

    const userMsg = `Analyze this team productivity data and provide insights:
${JSON.stringify(analyticsData, null, 2)}

Provide:
1. Key performance highlights
2. Areas needing improvement
3. Specific actionable recommendations
4. Predicted blockers for next sprint
5. Team health score (1-10) with reasoning`;

    return this.callClaude(system, userMsg);
  }
}
